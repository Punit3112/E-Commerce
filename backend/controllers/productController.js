import { v2 as cloudinary } from 'cloudinary';
import mongoose from 'mongoose';
import productModel from '../models/productModel.js';

const getImageUrl = (buffer) => new Promise((resolve, reject) => {
  cloudinary.uploader.upload_stream(
    { resource_type: 'image' },
    (error, result) => {
      if (error) return reject(error);
      if (!result?.secure_url) return reject(new Error('Cloudinary returned no image URL'));
      return resolve(result.secure_url);
    }
  ).end(buffer);
});

const listProducts = async (req, res) => {
  const products = await productModel.find({}).sort({ date: -1 }).lean();
  return res.json({ success: true, products });
};

const addProduct = async (req, res) => {
  const {
    name,
    description,
    price,
    category,
    subCategory,
    sizes,
    bestseller
  } = req.body ?? {};

  const trimmedName = typeof name === 'string' ? name.trim() : '';
  const trimmedDescription = typeof description === 'string' ? description.trim() : '';
  const numericPrice = Number(price);
  const uploadedFiles = Object.values(req.files ?? {}).flat();

  if (
    !trimmedName ||
    !trimmedDescription ||
    typeof category !== 'string' ||
    !category.trim() ||
    typeof subCategory !== 'string' ||
    !subCategory.trim() ||
    !Number.isFinite(numericPrice) ||
    numericPrice < 0 ||
    uploadedFiles.length === 0
  ) {
    return res.status(400).json({
      success: false,
      message: 'Name, description, valid price, category, sub-category, and at least one image are required'
    });
  }

  let parsedSizes;
  try {
    parsedSizes = typeof sizes === 'string' ? JSON.parse(sizes) : sizes;
  } catch {
    return res.status(400).json({ success: false, message: 'Sizes must be a JSON array' });
  }
  if (!Array.isArray(parsedSizes) || !parsedSizes.every((size) => typeof size === 'string')) {
    return res.status(400).json({ success: false, message: 'Sizes must be an array of strings' });
  }

  const cloudinarySettings = cloudinary.config();
  if (!cloudinarySettings.cloud_name || !cloudinarySettings.api_key || !cloudinarySettings.api_secret) {
    return res.status(503).json({ success: false, message: 'Image uploads are not configured on the server' });
  }

  const imageUrls = await Promise.all(uploadedFiles.map((file) => getImageUrl(file.buffer)));
  const product = await productModel.create({
    name: trimmedName,
    description: trimmedDescription,
    price: numericPrice,
    image: imageUrls,
    category: category.trim(),
    subCategory: subCategory.trim(),
    sizes: parsedSizes,
    bestseller: bestseller === true || bestseller === 'true',
    date: Date.now()
  });

  return res.status(201).json({ success: true, message: 'Product added', product });
};

const removeProduct = async (req, res) => {
  const { id } = req.body ?? {};
  if (typeof id !== 'string' || !mongoose.isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: 'A valid product id is required' });
  }

  const product = await productModel.findByIdAndDelete(id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  return res.json({ success: true, message: 'Product removed' });
};

const singleProduct = async (req, res) => {
  const { productId } = req.body ?? {};
  if (typeof productId !== 'string' || !mongoose.isValidObjectId(productId)) {
    return res.status(400).json({ success: false, message: 'A valid product id is required' });
  }

  const product = await productModel.findById(productId).lean();
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  return res.json({ success: true, product });
};

export { listProducts, addProduct, removeProduct, singleProduct };
