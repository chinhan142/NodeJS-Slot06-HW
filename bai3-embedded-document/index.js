/**
 * Bài tập 3: Lưu trữ cấu trúc lồng nhau (Embedded Document)
 * 
 * Yêu cầu:
 * Thiết kế Schema Store (Cửa hàng) chứa một Embedded Document là thông tin location
 * (bao gồm street, district, city). Viết lệnh Mongoose tạo mới một cửa hàng áp dụng
 * cấu trúc lồng nhau này.
 */

const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('../utils/db');

// 1. Định nghĩa Sub-Schema cho Location (hoặc object lồng trực tiếp)
const locationSchema = new mongoose.Schema({
  street: { type: String, required: true },
  district: { type: String, required: true },
  city: { type: String, required: true }
}, { _id: false }); // _id: false nếu không cần tạo ID riêng cho sub-document

// 2. Định nghĩa Schema Store chứa Embedded Document location
const storeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true },
    location: locationSchema // Embedded Document
  },
  { timestamps: true }
);

const Store = mongoose.models.Store || mongoose.model('Store', storeSchema);

async function runDemo() {
  try {
    await connectDB();

    // Làm sạch dữ liệu cũ
    await Store.deleteMany({});

    console.log('--- Tạo mới Cửa hàng với Cấu trúc Lồng nhau (Embedded Document) ---');

    const newStore = new Store({
      name: 'Cửa hàng Flagship Hà Nội',
      code: 'STORE_HN_01',
      location: {
        street: '123 Đường Thái Hà',
        district: 'Đống Đa',
        city: 'Hà Nội'
      }
    });

    const savedStore = await newStore.save();
    console.log('✅ Tạo Cửa hàng mới thành công:');
    console.log(JSON.stringify(savedStore, null, 2));

    // Truy vấn thử theo trường lồng nhau (embedded field query)
    console.log('\n--- Truy vấn Cửa hàng thuộc thành phố "Hà Nội" ---');
    const hnStores = await Store.find({ 'location.city': 'Hà Nội' });
    console.log(`🔍 Tìm thấy ${hnStores.length} cửa hàng tại Hà Nội:`);
    console.log(hnStores);

  } catch (error) {
    console.error('Lỗi khi chạy demo Bài 3:', error);
  } finally {
    await disconnectDB();
  }
}

if (require.main === module) {
  runDemo();
}

module.exports = { Store, storeSchema };
