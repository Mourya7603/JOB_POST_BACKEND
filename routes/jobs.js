const express = require('express');
const Job = require('../models/Job');

const router = express.Router();

// GET /api/jobs - Get all jobs with optional search
router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    let query = {};

    if (search && search.trim() !== '') {
      query = {
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { company: { $regex: search, $options: 'i' } },
          { location: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const jobs = await Job.find(query).sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: jobs,
      count: jobs.length
    });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching jobs',
      error: error.message
    });
  }
});

// GET /api/jobs/:id - Get single job by ID
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }
    
    res.json({
      success: true,
      data: job
    });
  } catch (error) {
    console.error('Error fetching job:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching job',
      error: error.message
    });
  }
});

// POST /api/jobs - Create new job
router.post('/', async (req, res) => {
  try {
    const { title, company, location, salary, type, description, qualifications } = req.body;

    // Process qualifications - handle both array and string input
    let qualificationsArray = qualifications;
    if (typeof qualifications === 'string') {
      qualificationsArray = qualifications.split('\n')
        .filter(q => q.trim() !== '')
        .map(q => q.trim());
    }

    const jobData = {
      title,
      company,
      location,
      salary: Number(salary),
      type,
      description,
      qualifications: qualificationsArray
    };

    const job = new Job(jobData);
    const savedJob = await job.save();

    res.status(201).json({
      success: true,
      message: 'Job created successfully',
      data: savedJob
    });
  } catch (error) {
    console.error('Error creating job:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error creating job',
      error: error.message
    });
  }
});

// DELETE /api/jobs/:id - Delete job by ID
router.delete('/:id', async (req, res) => {
  try {
    const deletedJob = await Job.findByIdAndDelete(req.params.id);
    
    if (!deletedJob) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Job deleted successfully',
      data: deletedJob
    });
  } catch (error) {
    console.error('Error deleting job:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting job',
      error: error.message
    });
  }
});

// PUT /api/jobs/:id - Update job by ID
router.put('/:id', async (req, res) => {
  try {
    const { title, company, location, salary, type, description, qualifications } = req.body;

    // Process qualifications
    let qualificationsArray = qualifications;
    if (typeof qualifications === 'string') {
      qualificationsArray = qualifications.split('\n')
        .filter(q => q.trim() !== '')
        .map(q => q.trim());
    }

    const updateData = {
      title,
      company,
      location,
      salary: Number(salary),
      type,
      description,
      qualifications: qualificationsArray
    };

    const updatedJob = await Job.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedJob) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    res.json({
      success: true,
      message: 'Job updated successfully',
      data: updatedJob
    });
  } catch (error) {
    console.error('Error updating job:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error updating job',
      error: error.message
    });
  }
});

module.exports = router;