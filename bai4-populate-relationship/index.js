/**
 * Bài tập 4: Thiết kế quan hệ 1-N và Populate dữ liệu
 * 
 * Yêu cầu:
 * Định nghĩa thêm Schema Order (Đơn hàng). Trong đó trường product_id tham chiếu 
 * tới Collection Product. Viết một hàm lấy ra thông tin một Đơn hàng bất kỳ, đồng thời 
 * tự động nạp (nhúng) toàn bộ thông tin chi tiết của Sản phẩm vào kết quả trả về.
 * 
 * Gợi ý:
 * - type: mongoose.Schema.Types.ObjectId, ref: 'Product'
 * - .populate('product_id')
 */

const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('../utils/db');

// 1. Schema Product
const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, required: true }
}, { timestamps: true });

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

// 2. Schema Order với tham chiếu tới Product
const orderSchema = new mongoose.Schema({
  order_code: { type: String, required: true, unique: true },
  quantity: { type: Number, required: true, default: 1 },
  total_amount: { type: Number, required: true },
  customer_name: { type: String, required: true },
  product_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product', // Tham chiếu đến model 'Product'
    required: true
  }
}, { timestamps: true });

const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);

/**
 * Lấy thông tin chi tiết một Đơn hàng và tự động populate dữ liệu Sản phẩm
 */
async function getOrderWithProductDetails(orderId) {
  const order = await Order.findById(orderId).populate('product_id');
  return order;
}

async function runDemo() {
  try {
    await connectDB();

    // Làm sạch dữ liệu cũ
    await Product.deleteMany({});
    await Order.deleteMany({});

    console.log('--- 1. Tạo sản phẩm mẫu ---');
    const sampleProduct = await Product.create({
      name: 'iPhone 15 Pro Max 256GB',
      price: 29990,
      category: 'Mobile'
    });
    console.log('✅ Sản phẩm mẫu được khởi tạo:');
    console.log(sampleProduct);

    console.log('\n--- 2. Tạo đơn hàng mới tham chiếu tới product_id của Sản phẩm mẫu ---');
    const sampleOrder = await Order.create({
      order_code: 'ORD-2026-0001',
      quantity: 2,
      total_amount: sampleProduct.price * 2,
      customer_name: 'Nguyen Van A',
      product_id: sampleProduct._id
    });
    console.log('✅ Đơn hàng vừa tạo (Chưa populate product_id):');
    console.log(sampleOrder);

    console.log('\n--- 3. Truy vấn và Populate thông tin chi tiết của Sản phẩm ---');
    const populatedOrder = await getOrderWithProductDetails(sampleOrder._id);
    console.log('✅ Kết quả Đơn hàng sau khi gọi .populate("product_id"):');
    console.log(JSON.stringify(populatedOrder, null, 2));

  } catch (error) {
    console.error('Lỗi khi chạy demo Bài 4:', error);
  } finally {
    await disconnectDB();
  }
}

if (require.main === module) {
  runDemo();
}

module.exports = { Product, Order, getOrderWithProductDetails };
