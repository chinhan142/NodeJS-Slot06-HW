/**
 * Bài tập 5: Xử lý dữ liệu khuyết thiếu (Missing Fields)
 * 
 * Yêu cầu:
 * Viết script quét qua database, tìm tất cả các sản phẩm CŨ (hoàn toàn chưa có trường `stock`)
 * và cập nhật mặc định giá trị stock của chúng bằng 10.
 * 
 * Gợi ý:
 * - Toán tử điều kiện: { stock: { $exists: false } }
 * - Lệnh cập nhật: updateMany() với toán tử $set: { stock: 10 }
 */

const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('../utils/db');

// Schema linh hoạt (strict: false để mô phỏng dữ liệu cũ không chứa stock)
const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  category: String,
  stock: Number
}, { strict: false, timestamps: true });

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

async function runDemo() {
  try {
    await connectDB();

    // Làm sạch dữ liệu cũ
    await Product.deleteMany({});

    console.log('--- 1. Tạo dữ liệu giả lập (gồm cả sản phẩm mới đã có stock và sản phẩm cũ chưa có stock) ---');
    
    // Sử dụng db.collection trực tiếp hoặc insertMany không truyền stock để giả lập document cũ chưa có key stock
    const db = mongoose.connection.db;
    await db.collection('products').insertMany([
      { name: 'Sản phẩm Cũ 1', price: 100, category: 'Khác' }, // Không có trường stock
      { name: 'Sản phẩm Cũ 2', price: 200, category: 'Khác' }, // Không có trường stock
      { name: 'Sản phẩm Mới', price: 500, category: 'Mobile', stock: 50 } // Đã có trường stock
    ]);

    console.log('✅ Đã chèn dữ liệu ban đầu.');
    const initialProducts = await db.collection('products').find({}).toArray();
    console.log('Dữ liệu trước khi update:');
    console.log(initialProducts);

    console.log('\n--- 2. Quét sản phẩm thiếu trường stock (stock: { $exists: false }) và cập nhật stock = 10 ---');
    
    // Thực hiện updateMany
    const updateResult = await Product.updateMany(
      { stock: { $exists: false } },
      { $set: { stock: 10 } }
    );

    console.log(`✅ Kết quả updateMany: Matches: ${updateResult.matchedCount}, Modified: ${updateResult.modifiedCount}`);

    console.log('\n--- 3. Kiểm tra danh sách sản phẩm sau khi cập nhật ---');
    const updatedProducts = await Product.find({}).lean();
    console.log('Dữ liệu sau khi update:');
    console.log(JSON.stringify(updatedProducts, null, 2));

  } catch (error) {
    console.error('Lỗi khi chạy demo Bài 5:', error);
  } finally {
    await disconnectDB();
  }
}

if (require.main === module) {
  runDemo();
}

module.exports = { runDemo };
