import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import express from "express";
import cors from "cors";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express4";
import connectDB from "./config/db.js";
import Project from "./models/Project.js";

dotenv.config();
const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// GraphQL Schema
const typeDefs = `#graphql

  type Project {
    id: ID!
    title: String!
    description: String!
    technology: [String!]!
    category: String!
    githubUrl: String
  }

  type User {
    id: ID!
    name: String!
    email: String!
    role: String!
  }
    type AuthPayload {
  token: String!
  user: User!
}

  type Query {
    hello: String!
    projects: [Project!]!
    project(id: ID!): Project
    me: User
  }

  type Mutation {

    addProject(
      title: String!
      description: String!
      technology: [String!]!
      category: String!
      githubUrl: String
    ): Project!

    registerUser(
      name: String!
      email: String!
      password: String!
    ): User!

    loginUser(
  email: String!
  password: String!
): AuthPayload!

  }
`;

// Check whether the user is logged in
function requireAuth(context) {
  if (!context.user) {
    throw new Error("Please login first.");
  }

  return context.user;
}

// Check whether the user is an admin
function requireAdmin(context) {
  const user = requireAuth(context);

  if (user.role !== "admin") {
    throw new Error("Access denied. Admin only.");
  }

  return user;
}

// GraphQL Resolvers
const resolvers = {

  Query: {
    hello: () => "Welcome to ProjectVault Backend!",

    projects: async () => {
      return await Project.find();
    },

    project: async (_, args) => {
      return await Project.findById(args.id);
    },

  me: async (_, args, context) => {
    return context.user;
  }
  },

  Mutation: {

    // Add a new project
   addProject: async (_, args, context) => {

  const user = requireAuth(context);

  const newProject = new Project({
    title: args.title,
    description: args.description,
    technology: args.technology,
    category: args.category,
    githubUrl: args.githubUrl || ""
  });

  return await newProject.save();
},

    // Register a new user
    registerUser: async (_, args) => {

      const { name, email, password } = args;

      // Check if email already exists
      const existingUser = await User.findOne({
        email: email.toLowerCase()
      });

      if (existingUser) {
        throw new Error("Email is already registered.");
      }

      // Hash the password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create new user
      const newUser = new User({
        name: name,
        email: email.toLowerCase(),
        password: hashedPassword
      });

      // Save user in MongoDB
      return await newUser.save();
    },

    // Login an existing user
loginUser: async (_, args) => {

  const { email, password } = args;

  // Find user by email
  const user = await User.findOne({
    email: email.toLowerCase()
  });

  if (!user) {
    throw new Error("Invalid email or password.");
  }

  // Compare entered password with stored hash
  const isPasswordValid = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordValid) {
    throw new Error("Invalid email or password.");
  }

  // Create JWT token
  const token = jwt.sign(
    {
      userId: user._id.toString(),
      role: user.role
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d"
    }
  );

  // Return token and user details
  return {
    token,
    user
  };
}

  }
};

// Start Apollo Server
async function startServer() {
  try {
    await connectDB();

    const server = new ApolloServer({
      typeDefs,
      resolvers
    });

    await server.start();

    app.use(
  "/graphql",
  expressMiddleware(server, {
    context: async ({ req }) => {

      const authHeader = req.headers.authorization;

      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return { user: null };
      }

      const token = authHeader.split(" ")[1];

      try {
        const decoded = jwt.verify(
          token,
          process.env.JWT_SECRET
        );

        const user = await User.findById(decoded.userId)
          .select("-password");

        return { user };

      } catch (error) {
        return { user: null };
      }
    }
  })
);

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
      console.log(`GraphQL API at http://localhost:${PORT}/graphql`);
    });

  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
}

startServer();
