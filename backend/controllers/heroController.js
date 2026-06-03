import Hero from '../models/Hero.js';
import { uploadToCloudinary } from '../utils/cloudinary.js';

// Get hero content (if none exists, returns default settings or empty object)
export const getHero = async (req, res) => {
  try {
    let hero = await Hero.findOne();
    if (!hero) {
      // Create a default one if it doesn't exist
      hero = await Hero.create({});
    }
    res.json(hero);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update hero content
export const updateHero = async (req, res) => {
  try {
    const { tagline, titleLine1, titleLine2Outline, titleLine3, subtitle, buttonText } = req.body;
    let hero = await Hero.findOne();
    if (!hero) {
      hero = new Hero();
    }

    hero.tagline = tagline !== undefined ? tagline : hero.tagline;
    hero.titleLine1 = titleLine1 !== undefined ? titleLine1 : hero.titleLine1;
    hero.titleLine2Outline = titleLine2Outline !== undefined ? titleLine2Outline : hero.titleLine2Outline;
    hero.titleLine3 = titleLine3 !== undefined ? titleLine3 : hero.titleLine3;
    hero.subtitle = subtitle !== undefined ? subtitle : hero.subtitle;
    hero.buttonText = buttonText !== undefined ? buttonText : hero.buttonText;

    if (req.file) {
      hero.bgImage = await uploadToCloudinary(req.file);
    }

    const updatedHero = await hero.save();
    res.json(updatedHero);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
