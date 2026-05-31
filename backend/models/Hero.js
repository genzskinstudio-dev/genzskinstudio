import mongoose from 'mongoose';

const heroSchema = new mongoose.Schema({
  tagline: {
    type: String,
    default: 'Est. 2025 — Skincare Reimagined',
  },
  titleLine1: {
    type: String,
    default: 'GLOW UP',
  },
  titleLine2Outline: {
    type: String,
    default: 'WITH GENZ',
  },
  titleLine3: {
    type: String,
    default: 'SKIN STUDIO',
  },
  subtitle: {
    type: String,
    default: 'Clean beauty curated for the next generation. No fluff. No toxins. Just results.',
  },
  buttonText: {
    type: String,
    default: 'Shop Now',
  },
  bgImage: {
    type: String,
    default: '',
  },
}, { timestamps: true });

const Hero = mongoose.model('Hero', heroSchema);
export default Hero;
