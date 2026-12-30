import React, { useState } from "react";
import {
  Search,
  Bookmark,
  BookmarkCheck,
  Plus,
  Code2,
  GraduationCap,
  ArrowUpRight,
  Github,
  CheckCircle2,
  Menu,
  X,
  Layers3,
} from "lucide-react";

const sampleProjects = [
  {
    id: 1,
    title: "CampusConnect",
    category: "Web Development",
    description:
      "A student community platform to share announcements and connect with classmates.",
    technologies: ["React", "Node.js", "MongoDB"],
    author: "Aarav Sharma",
    year: "2025",
    status: "Approved",
  },
  {
    id: 2,
    title: "Smart Attendance System",
    category: "AI / Machine Learning",
    description:
      "An attendance management system using face recognition.",
    technologies: ["Python", "OpenCV", "Machine Learning"],
    author: "Priya Singh",
    year: "2025",
    status: "Approved",
  },
  {
    id: 3,
    title: "EcoTrack",
    category: "Environment",
    description:
      "A platform that helps users understand their environmental impact.",
    technologies: ["HTML", "CSS", "JavaScript"],
    author: "Rohan Verma",
    year: "2024",
    status: "Approved",
  },
  {
    id: 4,
    title: "Library Management Portal",
    category: "Web Development",
    description:
      "A portal for managing library books and student records.",
    technologies: ["React", "Express", "MySQL"],
    author: "Neha Gupta",
    year: "2024",
    status: "Approved",
  },
  {
    id: 5,
    title: "Expense Buddy",
    category: "App Development",
    description:
      "An application for tracking personal expenses.",
    technologies: ["JavaScript", "React", "CSS"],
    author: "Kabir Mehta",
    year: "2025",
    status: "Approved",
  },
];

const categories = [
  "All Projects",
  "Web Development",
  "AI / Machine Learning",
  "App Development",
  "Environment",
  "Other",
];

function App() {
  const [page, setPage] = useState("home");
  const [projects, setProjects] = useState(sampleProjects);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Projects");
  const [bookmarks, setBookmarks] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [notice, setNotice] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  // Authentication states
const [user, setUser] = useState(null);
const [token, setToken] = useState(
  localStorage.getItem("projectvault_token") || ""
);

  const approvedProjects = projects.filter(
    (project) => project.status === "Approved"
  );

  const pendingProjects = projects.filter(
    (project) => project.status === "Pending"
  );

  const displayedProjects = approvedProjects.filter((project) => {
    const matchesSearch =
      project.title.toLowerCase().includes(search.toLowerCase()) ||
      project.description.toLowerCase().includes(search.toLowerCase()) ||
      project.technologies.join(" ").toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All Projects" || project.category === category;

    const matchesBookmark =
      page !== "bookmarks" || bookmarks.includes(project.id);

    return matchesSearch && matchesCategory && matchesBookmark;
  });

  
async function handleAuthentication(event) {
  event.preventDefault();

  const form = new FormData(event.currentTarget);

  const name = form.get("name");
  const email = form.get("email");
  const password = form.get("password");

  const isRegister = page === "register";

  const query = isRegister
    ? `
      mutation RegisterUser($name: String!, $email: String!, $password: String!) {
        registerUser(name: $name, email: $email, password: $password) {
          id
          name
          email
          role
        }
      }
    `
    : `
      mutation LoginUser($email: String!, $password: String!) {
        loginUser(email: $email, password: $password) {
          token
          user {
            id
            name
            email
            role
          }
        }
      }
    `;

  const variables = isRegister
    ? { name, email, password }
    : { email, password };

  try {
    const response = await fetch("http://localhost:5000/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ query, variables })
    });

    const result = await response.json();

    if (result.errors) {
      throw new Error(result.errors[0].message);
    }

    if (isRegister) {
      setNotice("Registration successful! Please login.");
      navigate("login");
    } else {
      const loggedInUser = result.data.loginUser;

      localStorage.setItem(
        "projectvault_token",
        loggedInUser.token
      );

      setToken(loggedInUser.token);
      setUser(loggedInUser.user);

      setNotice("Login successful! Welcome to ProjectVault.");
      navigate("home");
    }

  } catch (error) {
    setNotice(error.message);
  }
}


  function navigate(nextPage) {
    setPage(nextPage);
    setSelectedProject(null);
    setSearch("");
    setCategory("All Projects");
    setMenuOpen(false);
  }

  function toggleBookmark(id) {
    setBookmarks((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  }

 
async function submitProject(event) {
  event.preventDefault();

  const form = new FormData(event.currentTarget);

  const title = form.get("title");
  const description = form.get("description");
  const category = form.get("category");
  const author = form.get("author");
  const githubUrl = form.get("githubUrl");

  const technology = form
    .get("technologies")
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item !== "");

  try {
    const response = await fetch("http://localhost:5000/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        query: `
          mutation AddProject(
            $title: String!
            $description: String!
            $technology: [String!]!
            $category: String!
            $githubUrl: String
          ) {
            addProject(
              title: $title
              description: $description
              technology: $technology
              category: $category
                githubUrl: $githubUrl
            ) {
              id
              title
              description
              technology
              category
                githubUrl
            }
          }
        `,
        variables: {
          title,
          description,
          technology,
          category,
  githubUrl
        }
      })
    });

    const result = await response.json();

    if (result.errors) {
      throw new Error(result.errors[0].message);
    }

    const savedProject = result.data.addProject;

    const newProject = {
      id: savedProject.id,
      title: savedProject.title,
      description: savedProject.description,
      technologies: savedProject.technology,
      category: savedProject.category,
        githubUrl: savedProject.githubUrl,
      author,
      year: new Date().getFullYear().toString(),
      status: "Pending"
    };

    setProjects((previous) => [...previous, newProject]);

    setNotice("Project submitted successfully! Waiting for admin approval.");

    navigate("home");

  } catch (error) {
    console.error("Project submission failed:", error);
    setNotice("Failed to submit project. Please try again.");
  }
}


  function approveProject(id) {
    setProjects((previous) =>
      previous.map((project) =>
        project.id === id
          ? { ...project, status: "Approved" }
          : project
      )
    );
  }

  return (
    <div className="app">

      {/* NAVIGATION BAR */}

      <header className="navbar">

        <button className="logo" onClick={() => navigate("home")}>
          <Layers3 size={23} />
          ProjectVault
        </button>

        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          <button onClick={() => navigate("home")}>Home</button>
          <button onClick={() => navigate("explore")}>
            Explore Projects
          </button>
          <button onClick={() => navigate("bookmarks")}>
            Bookmarks
          </button>
          <button onClick={() => navigate("admin")}>
            Admin Demo
          </button>
          <button onClick={() => navigate("login")}>
  Login
</button>

<button onClick={() => navigate("register")}>
  Register
</button>
        </nav>

        <button
          className="menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

      </header>

      {/* NOTIFICATION */}

      {notice && (
        <div className="notice">
          {notice}
          <button onClick={() => setNotice("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* MAIN CONTENT */}

      {selectedProject ? (

        <ProjectDetails
          project={selectedProject}
          saved={bookmarks.includes(selectedProject.id)}
          onBack={() => setSelectedProject(null)}
          onBookmark={() => toggleBookmark(selectedProject.id)}
        />

     ) : page === "login" ? (

  <AuthPage
    isRegister={false}
    onSubmit={handleAuthentication}
    onNavigate={() => navigate("register")}
  />

) : page === "register" ? (

  <AuthPage
    isRegister={true}
    onSubmit={handleAuthentication}
    onNavigate={() => navigate("login")}
  />

) : page === "home" ? (

        <HomePage
          projects={approvedProjects}
          onExplore={() => navigate("explore")}
          onUpload={() => navigate("upload")}
          onOpen={setSelectedProject}
        />

      ) : page === "upload" ? (

        <UploadPage
          onSubmit={submitProject}
          onCancel={() => navigate("home")}
        />

      ) : page === "admin" ? (

        <AdminPage
          projects={pendingProjects}
          onApprove={approveProject}
        />

      ) : (

        <ExplorePage
          title={page === "bookmarks" ? "Your Bookmarks" : "Explore Projects"}
          projects={displayedProjects}
          search={search}
          setSearch={setSearch}
          category={category}
          setCategory={setCategory}
          onOpen={setSelectedProject}
          bookmarks={bookmarks}
          onBookmark={toggleBookmark}
          onUpload={() => navigate("upload")}
        />

      )}

      {/* FOOTER */}

      <footer className="footer">
        <h3>ProjectVault</h3>
        <p>College Project Knowledge Repository</p>
        <span>Learn from projects. Build something better.</span>
      </footer>

    </div>
  );
}


/* HOME PAGE */

function HomePage({ projects, onExplore, onUpload, onOpen }) {
  return (
    <main>

      <section className="hero">

        <div className="hero-content">

          <span className="eyebrow">
            <GraduationCap size={17} />
            BUILT FOR STUDENT LEARNING
          </span>

          <h1>
            Discover Projects.
            <br />
            <span>Build What's Next.</span>
          </h1>

          <p>
            ProjectVault brings college projects together in one place.
            Explore previous work, understand how it was built and
            find inspiration for your next idea.
          </p>

          <div className="hero-buttons">

            <button className="primary-btn" onClick={onExplore}>
              Explore Projects <ArrowUpRight size={17} />
            </button>

            <button className="secondary-btn" onClick={onUpload}>
              <Plus size={17} /> Submit a Project
            </button>

          </div>

        </div>

        <div className="hero-visual">
          <Code2 size={100} />
          <h3>Project Library</h3>
          <p>Ideas become projects.</p>
        </div>

      </section>

      <section className="stats">

        <div>
          <h2>{projects.length}</h2>
          <p>Sample Projects</p>
        </div>

        <div>
          <h2>05</h2>
          <p>Project Categories</p>
        </div>

        <div>
          <h2>01</h2>
          <p>Learning Platform</p>
        </div>

      </section>

      <section className="section">

        <div className="section-heading">
          <h2>Recently Added Projects</h2>

          <button className="text-btn" onClick={onExplore}>
            View All Projects <ArrowUpRight size={16} />
          </button>
        </div>

        <div className="project-grid">

          {projects.slice(0, 3).map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onOpen={() => onOpen(project)}
            />
          ))}

        </div>

      </section>

      <section className="how-section">

        <h2>How ProjectVault Works</h2>

        <div className="how-grid">

          <div>
            <h3>01. Submit</h3>
            <p>Students share their project details.</p>
          </div>

          <div>
            <h3>02. Review</h3>
            <p>Admin reviews the submitted projects.</p>
          </div>

          <div>
            <h3>03. Discover</h3>
            <p>Other students explore and learn.</p>
          </div>

        </div>

      </section>

    </main>
  );
}


/* EXPLORE PROJECTS PAGE */

function ExplorePage({
  title,
  projects,
  search,
  setSearch,
  category,
  setCategory,
  onOpen,
  bookmarks,
  onBookmark,
  onUpload,
}) {
  return (
    <main className="content-page">

      <div className="page-heading">

        <div>
          <h1>{title}</h1>
          <p>Discover projects and learn from previous student work.</p>
        </div>

        <button className="primary-btn" onClick={onUpload}>
          <Plus size={17} /> Upload Project
        </button>

      </div>

      <div className="filter-bar">

        <div className="search-box">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          {categories.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>

      </div>

      <p className="result-count">
        {projects.length} projects found
      </p>

      {projects.length > 0 ? (

        <div className="project-grid">

          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onOpen={() => onOpen(project)}
              saved={bookmarks.includes(project.id)}
              onBookmark={() => onBookmark(project.id)}
            />
          ))}

        </div>

      ) : (

        <div className="empty-state">
          <h2>No Projects Found</h2>
          <p>Try another search or category.</p>
        </div>

      )}

    </main>
  );
}


/* PROJECT CARD */

function ProjectCard({ project, onOpen, saved, onBookmark }) {
  return (
    <article className="project-card">

      <div className="card-top">

        <span className="category-tag">
          {project.category}
        </span>

        {onBookmark && (
          <button className="bookmark-btn" onClick={onBookmark}>
            {saved ? <BookmarkCheck size={20} /> : <Bookmark size={20} />}
          </button>
        )}

      </div>

      <h3>{project.title}</h3>

      <p>{project.description}</p>

      <div className="technology-list">

        {project.technologies.map((technology) => (
          <span key={technology}>{technology}</span>
        ))}

      </div>

      <div className="card-bottom">

        <span>By {project.author}</span>

        <button onClick={onOpen}>
          View Details <ArrowUpRight size={15} />
        </button>

      </div>

    </article>
  );
}


/* PROJECT DETAILS PAGE */

function ProjectDetails({ project, saved, onBack, onBookmark }) {
  return (
    <main className="content-page">

      <button className="back-btn" onClick={onBack}>
        ← Back to Projects
      </button>

      <div className="details-layout">

        <section className="details-main">

          <span className="category-tag">
            {project.category}
          </span>

          <h1>{project.title}</h1>

          <p>{project.description}</p>

          <h3>Technologies Used</h3>

          <div className="technology-list">
            {project.technologies.map((technology) => (
              <span key={technology}>{technology}</span>
            ))}
          </div>

          <h3>About This Project</h3>

          <p>
            This project is shared on ProjectVault to help students
            understand previous work, learn new technologies and
            get ideas for their own projects.
          </p>

         {project.githubUrl && (
  <a
    className="github-link"
    href={project.githubUrl}
    target="_blank"
    rel="noreferrer"
  >
    <Github size={18} /> GitHub Repository
  </a>
)}

        </section>

        <aside className="details-sidebar">

          <h3>Project Information</h3>

          <p>Submitted By: <strong>{project.author}</strong></p>

          <p>Academic Year: <strong>{project.year}</strong></p>

          <p>
            Status: <strong className="approved">
              <CheckCircle2 size={15} /> Approved
            </strong>
          </p>

          <button className="primary-btn" onClick={onBookmark}>
            {saved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
            {saved ? "Bookmarked" : "Save Project"}
          </button>

        </aside>

      </div>

    </main>
  );
}


/* UPLOAD PROJECT PAGE */

function UploadPage({ onSubmit, onCancel }) {
  return (
    <main className="content-page upload-page">

      <button className="back-btn" onClick={onCancel}>
        ← Back to Home
      </button>

      <h1>Submit Your Project</h1>

      <p>Share your project with other college students.</p>

      <form className="project-form" onSubmit={onSubmit}>

        <label>
          Project Title
          <input
            name="title"
            type="text"
            placeholder="Enter project title"
            required
          />
        </label>

        <label>
          Project Category
          <select name="category" required>
            {categories.slice(1).map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>

        <label className="full-width">
          Project Description
          <textarea
            name="description"
            rows="5"
            placeholder="Explain your project..."
            required
          />
        </label>

        <label className="full-width">
          Technologies Used
          <input
            name="technologies"
            type="text"
            placeholder="React, Node.js, MongoDB"
            required
          />
        </label>


<label className="full-width">
  GitHub Repository URL (Optional)
  <input
    name="githubUrl"
    type="url"
    placeholder="https://github.com/username/repository"
  />
</label>


        <label>
          Your Name
          <input
            name="author"
            type="text"
            placeholder="Enter your name"
            required
          />
        </label>

        <div className="full-width form-actions">

          <button
            type="button"
            className="secondary-btn"
            onClick={onCancel}
          >
            Cancel
          </button>

          <button type="submit" className="primary-btn">
            Submit Project <ArrowUpRight size={17} />
          </button>

        </div>

      </form>

    </main>
  );
}


/* ADMIN PAGE */

function AdminPage({ projects, onApprove }) {
  return (
    <main className="content-page">

      <h1>Admin Project Review</h1>

      <p>Review project submissions before publishing them.</p>

      {projects.length === 0 ? (

        <div className="empty-state">
          <CheckCircle2 size={35} />
          <h2>No Pending Projects</h2>
          <p>There are currently no projects waiting for approval.</p>
        </div>

      ) : (

        projects.map((project) => (

          <article className="admin-card" key={project.id}>

            <div>
              <span className="category-tag">{project.category}</span>
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              <small>Submitted by {project.author}</small>
            </div>

            <button
              className="primary-btn"
              onClick={() => onApprove(project.id)}
            >
              <CheckCircle2 size={17} /> Approve
            </button>

          </article>

        ))

      )}

    </main>
  );
}


/* LOGIN AND REGISTRATION PAGE */

function AuthPage({ isRegister, onSubmit, onNavigate }) {
  return (
    <main className="content-page upload-page">

      <h1>
        {isRegister ? "Create Your Account" : "Welcome Back"}
      </h1>

      <p>
        {isRegister
          ? "Register to explore and share college projects."
          : "Login to continue using ProjectVault."}
      </p>

      <form className="project-form" onSubmit={onSubmit}>

        {isRegister && (
          <label className="full-width">
            Your Name
            <input
              name="name"
              type="text"
              placeholder="Enter your name"
              required
            />
          </label>
        )}

        <label className="full-width">
          Email Address
          <input
            name="email"
            type="email"
            placeholder="Enter your email"
            required
          />
        </label>

        <label className="full-width">
          Password
          <input
            name="password"
            type="password"
            placeholder="Enter your password"
            minLength="8"
            required
          />
        </label>

        <div className="full-width form-actions">

          <button type="submit" className="primary-btn">
            {isRegister ? "Register" : "Login"}
          </button>

        </div>

      </form>

      <p>
        {isRegister
          ? "Already have an account? "
          : "Don't have an account? "}

        <button
          type="button"
          className="text-btn"
          onClick={onNavigate}
        >
          {isRegister ? "Login here" : "Register here"}
        </button>
      </p>

    </main>
  );
}


export default App;