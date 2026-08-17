/**
 * Bài tập 1: Thiết lập Schema Validation chặt chẽ
 * 
 * Yêu cầu:
 * - name: String, bắt buộc, tối thiểu 5 ký tự (required: true, minlength: 5)
 * - price: Number, bắt buộc, tối thiểu là 0 (required: true, min: 0)
 * - category: String, bắt buộc (required: true)
 * - Cấu hình timestamps: true để Mongoose tự động ghi nhận createdAt và updatedAt.
 */

const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('../utils/db');

// 1. Định nghĩa Product Schema với Validation chặt chẽ
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Tên sản phẩm là bắt buộc'],
      minlength: [5, 'Tên sản phẩm phải dài tối thiểu 5 ký tự'],
      trim: true
    },
    price: {
      type: Number,
      required: [true, 'Giá sản phẩm là bắt buộc'],
      min: [0, 'Giá sản phẩm phải là số dương (tối thiểu là 0)']
    },
    category: {
      type: String,
      required: [true, 'Danh mục sản phẩm là bắt buộc'],
      trim: true
    }
  },
  {
    timestamps: true // Tự động tạo createdAt và updatedAt
  }
);

// Tạo Model Product
const Product = mongoose.model('Product', productSchema);

async function runDemo() {
  try {
    await connectDB();

    console.log('\n--- 1. Thử tạo sản phẩm hợp lệ ---');
    const validProduct = new Product({
      name: 'MacBook Pro M3',
      price: 45000,
      category: 'Laptop'
    });
    const savedProduct = await validProduct.save();
    console.log('✅ Sản phẩm hợp lệ được tạo thành công:');
    console.log(savedProduct);

    console.log('\n--- 2. Thử tạo sản phẩm KHÔNG hợp lệ (Tên quá ngắn, Giá âm, thiếu danh mục) ---');
    try {
      const invalidProduct = new Product({
        name: 'Mac', // < 5 ký tự
        price: -500, // < 0
        // thiếu category
      });
      await invalidProduct.save();
    } catch (validationError) {
      console.log('❌ Bắt được lỗi validation đúng như mong đợi:');
      if (validationError.errors) {
        Object.keys(validationError.errors).forEach((key) => {
          console.log(` - ${key}: ${validationError.errors[key].message}`);
        });
      } else {
        console.log(validationError.message);
      }
    }

  } catch (error) {
    console.error('Lỗi khi chạy demo Bài 1:', error);
  } finally {
    await disconnectDB();
  }
}

// Chạy demo nếu file được thực thi trực tiếp
if (require.main === module) {
  runDemo();
}

module.exports = { Product, productSchema };
