/**
 * Bài tập 2: Truy vấn với Logic Operators phức tạp
 * 
 * Yêu cầu:
 * Viết mã lấy ra danh sách các Sản phẩm thỏa mãn điều kiện:
 * - Thuộc danh mục "Laptop" HOẶC "Mobile"
 * - VÀ có giá bán nhỏ hơn 20.000
 * 
 * Gợi ý toán tử:
 * - $in: ["Laptop", "Mobile"] hoặc $or
 * - $lt: 20000
 */

const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('../utils/db');

// Reuse Product Schema hoặc định nghĩa Product Schema
const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  category: String
}, { timestamps: true });

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

async function runDemo() {
  try {
    await connectDB();

    // Làm sạch dữ liệu mẫu cũ
    await Product.deleteMany({});

    // Tạo dữ liệu mẫu
    console.log('--- Đang khởi tạo dữ liệu mẫu cho Bài 2 ---');
    await Product.insertMany([
      { name: 'Dell XPS 13', price: 18000, category: 'Laptop' },
      { name: 'MacBook Air M2', price: 25000, category: 'Laptop' },
      { name: 'iPhone 13 mini', price: 15000, category: 'Mobile' },
      { name: 'iPhone 15 Pro Max', price: 30000, category: 'Mobile' },
      { name: 'iPad Air 5', price: 14000, category: 'Tablet' },
      { name: 'Galaxy Tab S9', price: 19000, category: 'Tablet' }
    ]);
    console.log('✅ Tạo dữ liệu mẫu thành công.');

    console.log('\n--- Thực hiện truy vấn: Danh mục là "Laptop" hoặc "Mobile" VÀ Giá < 20.000 ---');
    
    // Cú pháp tối ưu dùng $in kết hợp với $lt
    const products = await Product.find({
      category: { $in: ['Laptop', 'Mobile'] },
      price: { $lt: 20000 }
    });

    console.log(`🔍 Tìm thấy ${products.length} sản phẩm thỏa mãn điều kiện:`);
    console.log(JSON.stringify(products, null, 2));

    // Cách viết thay thế dùng $or kết hợp với $lt
    console.log('\n--- Cách 2: Sử dụng toán tử $or và $lt ---');
    const productsAlt = await Product.find({
      $or: [{ category: 'Laptop' }, { category: 'Mobile' }],
      price: { $lt: 20000 }
    });
    console.log(`🔍 Số sản phẩm tìm thấy (Cách 2): ${productsAlt.length}`);

  } catch (error) {
    console.error('Lỗi khi chạy demo Bài 2:', error);
  } finally {
    await disconnectDB();
  }
}

if (require.main === module) {
  runDemo();
}

module.exports = { runDemo };
