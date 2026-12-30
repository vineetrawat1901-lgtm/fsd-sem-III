
import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },

  description: {
    type: String,
    required: true
  },

  technology: {
    type: [String],
    required: true
  },

  category: {
    type: String,
    required: true
  },

githubUrl: {
  type: String,
  default: ""
}
});

const Project = mongoose.model("Project", projectSchema);

export default Project;
