const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    title: { 
      type: String, 
      required: [true, 'Job title is required'],
      trim: true
    },
    company: { 
      type: String, 
      required: [true, 'Company name is required'],
      trim: true
    },
    location: { 
      type: String, 
      required: [true, 'Location is required'],
      trim: true
    },
    salary: { 
      type: Number, 
      required: [true, 'Salary is required'],
      min: [0, 'Salary must be positive']
    },
    type: { 
      type: String, 
      required: [true, 'Job type is required'],
      enum: {
        values: ['Full-time (On-site)', 'Part-time (On-site)', 'Full-time (Remote)', 'Part-time (Remote)'],
        message: 'Invalid job type'
      }
    },
    description: { 
      type: String, 
      required: [true, 'Job description is required'],
      trim: true
    },
    qualifications: [{ 
      type: String, 
      required: [true, 'At least one qualification is required'],
      trim: true
    }]
  },
  { timestamps: true }
);

// Index for search functionality
jobSchema.index({ 
  title: 'text', 
  company: 'text', 
  location: 'text',
  description: 'text'
});

module.exports = mongoose.model("Job", jobSchema);