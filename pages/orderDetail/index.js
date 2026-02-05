import { request } from '../../utils/request'

Page({
  data: {
    orderId: '',
    orderInfo: {},
    // 状态映射表：0:未支付 1:已支付 2:待接单 3:待服务 4:已完成 5:已取消
    statusTextMap: {
      0: '未支付',
      1: '已支付',
      2: '待接单',
      3: '待服务',
      4: '已完成',
      5: '已取消'
    }
  },

  onLoad(options) {
    if (options.orderId) {
      this.setData({ orderId: options.orderId });
      this.getOrderDetail(options.orderId);
    }
  },

  onShow() {
    // 每次回到页面（如从评价页返回）都刷新一次数据
    if (this.data.orderId) {
      this.getOrderDetail(this.data.orderId);
    }
  },

// orderDetail/index.js
async getOrderDetail(orderId) {
  wx.showLoading({ title: '加载中...' });
  try {
    const res = await request({
      url: `/user/orders/${orderId}`,
      method: 'GET'
    });

    // 重点：将文字状态映射回数字，兼容你的 WXML 判断
    const statusMap = {
      "未支付": 0,
      "已支付": 1,
      "待接单": 2,
      "已接单": 3,
      "待服务": 3, // 这里的映射根据你后端实际逻辑微调
      "已完成": 4,
      "已取消": 5
    };

    // 如果后端返回的是文字，转换它；如果是数字则保持原样
    if (isNaN(res.status)) {
      res.statusValue = statusMap[res.status];
    } else {
      res.statusValue = parseInt(res.status);
    }

    this.setData({ orderInfo: res });
  } catch (err) {
    wx.showToast({ title: '获取详情失败', icon: 'none' });
  } finally {
    wx.hideLoading();
  }
},

  // 立即支付
  async handlePay() {
    wx.showLoading({ title: '发起支付...', mask: true });
    try {
      await request({
        url: `/user/orders/pay/${this.data.orderId}`,
        method: 'PUT'
      });
      wx.hideLoading();
      wx.showToast({ title: '支付成功', icon: 'success' });
      this.getOrderDetail(this.data.orderId); // 刷新状态
    } catch (err) {
      wx.hideLoading();
      wx.showToast({ title: err || '支付失败', icon: 'none' });
    }
  },

  handleContact(e) {
    // 从 dataset 中提取绑定的数据
    const { phone, name } = e.currentTarget.dataset;
  
    // 弹出 Toast
    wx.showToast({
      title: `正在联系${name || '师傅'}...`,
      icon: 'loading',
      duration: 2000,
      mask: true
    });
  
    // 调试查看是否拿到了数据
    console.log('师傅电话:', phone);
    console.log('师傅姓名:', name);
  },

  // 取消订单
  handleCancel() {
    wx.showModal({
      title: '提示',
      content: '确定要取消订单吗？',
      success: async (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '处理中...' });
          try {
            await request({
              url: `/user/orders/cancel/${this.data.orderId}`,
              method: 'PUT'
            });
            wx.showToast({ title: '已取消', icon: 'success' });
            this.getOrderDetail(this.data.orderId);
          } catch (err) {
            wx.showToast({ title: '取消失败', icon: 'none' });
          }
        }
      }
    });
  },

  // 去评价
  handleComment() {
    wx.navigateTo({
      url: `/pages/createComment/index?orderId=${this.data.orderId}`
    });
  },

  goCommentDetail(){
    wx.navigateTo({
      url: `/pages/commentDetail/index?orderId=${this.data.orderId}`
    });
  },

  // 重新预约
  handleAgain() {
    wx.navigateTo({
      url: `/pages/createOrder/index`
    });
  }
});