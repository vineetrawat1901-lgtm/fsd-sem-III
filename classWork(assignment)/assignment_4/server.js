
const express = require("express");
const { graphqlHTTP } = require("express-graphql");
const { buildSchema } = require("graphql");

// 1. Create Express application
const app = express();

// 2. Temporary student database
let students = [
    {
        id: "1",
        name: "Rahul",
        age: 20,
        course: "CSE"
    },
    {
        id: "2",
        name: "Aman",
        age: 21,
        course: "IT"
    }
];

// 3. Define GraphQL Schema
const schema = buildSchema(`
    type Student {
        id: ID!
        name: String!
        age: Int!
        course: String!
    }

    type Query {
        getStudents: [Student]
        getStudent(id: ID!): Student
    }

    type Mutation {
        addStudent(
            name: String!
            age: Int!
            course: String!
        ): Student

        updateStudent(
            id: ID!
            name: String!
            age: Int!
            course: String!
        ): Student

        deleteStudent(id: ID!): Student
    }
`);

// 4. Define Resolvers
const root = {

    // Get all students
    getStudents: () => {
        return students;
    },

    // Get student by ID
    getStudent: ({ id }) => {
        return students.find(student => student.id === id);
    },

    // Add new student
    addStudent: ({ name, age, course }) => {
        const newStudent = {
            id: String(students.length + 1),
            name,
            age,
            course
        };

        students.push(newStudent);
        return newStudent;
    },

    // Update student
    updateStudent: ({ id, name, age, course }) => {
        const student = students.find(s => s.id === id);

        if (!student) {
            throw new Error("Student not found");
        }

        student.name = name;
        student.age = age;
        student.course = course;

        return student;
    },

    // Delete student
    deleteStudent: ({ id }) => {
        const index = students.findIndex(s => s.id === id);

        if (index === -1) {
            throw new Error("Student not found");
        }

        return students.splice(index, 1)[0];
    }
};

// 5. Connect GraphQL with Express
app.use("/graphql", graphqlHTTP({
    schema: schema,
    rootValue: root,
    graphiql: true
}));

// 6. Start server
app.listen(3000, () => {
    console.log("Server running at http://localhost:3000/graphql");
});
