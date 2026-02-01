require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const multer = require('multer');
const { S3Client, PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const crypto = require('crypto');

const app = express();

// Config
const PORT = process.env.PORT || 3001;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://mohsenb_db_user:41pAjvZqq3nfYBQb@cluster0.eqarbok.mongodb.net/hardware-builder?retryWrites=true&w=majority';

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// MongoDB Connection (removed deprecated options)
mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB error:', err));

// Schemas
const ProjectSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  name: String,
  mode: String,
  template: String,
  inventory: Array,
  buildPlan: Object,
  materials: Object,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const InventorySchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  parts: Array,
  updatedAt: { type: Date, default: Date.now },
});

const Project = mongoose.model('Project', ProjectSchema);
const Inventory = mongoose.model('Inventory', InventorySchema);

// DigitalOcean Spaces Setup
let s3Client = null;
if (process.env.DO_SPACES_SECRET) {
  s3Client = new S3Client({
    endpoint: process.env.DO_SPACES_ENDPOINT || 'https://nyc3.digitaloceanspaces.com',
    region: process.env.DO_SPACES_REGION || 'nyc3',
    credentials: {
      accessKeyId: process.env.DO_SPACES_KEY,
      secretAccessKey: process.env.DO_SPACES_SECRET,
    },
    forcePathStyle: false,
  });
  console.log('✅ DigitalOcean Spaces configured');
} else {
  console.log('⚠️ DO Spaces not configured (missing DO_SPACES_SECRET)');
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

// Routes
app.get('/', (req, res) => res.json({ status: 'ok', service: 'Hardware Builder API' }));

app.get('/api/health', (req, res) => res.json({
  status: 'healthy',
  mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  spaces: s3Client ? 'configured' : 'not configured',
}));

// Projects
app.get('/api/projects/:userId', async (req, res) => {
  try {
    const projects = await Project.find({ userId: req.params.userId }).sort({ updatedAt: -1 }).limit(50);
    res.json({ projects });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/projects', async (req, res) => {
  try {
    const project = new Project({ ...req.body, createdAt: new Date(), updatedAt: new Date() });
    await project.save();
    res.status(201).json(project);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/projects/:projectId', async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.projectId, { ...req.body, updatedAt: new Date() }, { new: true });
    res.json(project);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/projects/:projectId', async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.projectId);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Inventory
app.get('/api/inventory/:userId', async (req, res) => {
  try {
    let inv = await Inventory.findOne({ userId: req.params.userId });
    if (!inv) inv = { parts: [] };
    res.json(inv);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/inventory/:userId', async (req, res) => {
  try {
    const inv = await Inventory.findOneAndUpdate(
      { userId: req.params.userId },
      { parts: req.body.parts, updatedAt: new Date() },
      { new: true, upsert: true }
    );
    res.json(inv);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// File Upload
app.post('/api/upload', upload.single('image'), async (req, res) => {
  try {
    if (!s3Client) return res.status(503).json({ error: 'Storage not configured' });
    if (!req.file) return res.status(400).json({ error: 'No file' });

    const key = `uploads/${Date.now()}-${crypto.randomUUID()}.${req.file.originalname.split('.').pop()}`;
    await s3Client.send(new PutObjectCommand({
      Bucket: process.env.DO_SPACES_BUCKET || 'hardware-builder-uploads',
      Key: key,
      Body: req.file.buffer,
      ContentType: req.file.mimetype,
      ACL: 'public-read',
    }));

    const url = `${process.env.DO_SPACES_ENDPOINT}/${process.env.DO_SPACES_BUCKET}/${key}`;
    res.json({ url, key });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/upload/base64', async (req, res) => {
  try {
    if (!s3Client) return res.json({ url: null, message: 'Storage not configured' });

    const { image } = req.body;
    const matches = image.match(/^data:image\/(\w+);base64,(.+)$/);
    if (!matches) return res.status(400).json({ error: 'Invalid format' });

    const ext = matches[1];
    const buffer = Buffer.from(matches[2], 'base64');
    const key = `scans/${Date.now()}-${crypto.randomUUID()}.${ext}`;

    await s3Client.send(new PutObjectCommand({
      Bucket: process.env.DO_SPACES_BUCKET || 'hardware-builder-uploads',
      Key: key,
      Body: buffer,
      ContentType: `image/${ext}`,
      ACL: 'public-read',
    }));

    const url = `${process.env.DO_SPACES_ENDPOINT}/${process.env.DO_SPACES_BUCKET}/${key}`;
    res.json({ url, key });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Start
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════╗
║  Hardware Builder Pro - Backend Server         ║
║  Running on: http://localhost:${PORT}              ║
╚════════════════════════════════════════════════╝
  `);
});
