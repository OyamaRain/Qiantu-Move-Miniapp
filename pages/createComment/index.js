const { request } = require('../../utils/request.js');

Page({
  data: {
    orderId: null,
    orderScore: 0,     // 默认 0 分 
    orderContent: '',
    moverRate: 0,      // 默认 0 分 
    moverContent: '',
    mover: {
      name: '加载中...',
      avatar: ''
    },
  },

  onLoad(options) {
    if (options.orderId) {
      this.setData({ orderId: options.orderId });
      this.fetchMoverInfo(options.orderId);
    }
  },

  async fetchMoverInfo(orderId) {
    try {
      const data = await request({
        url: `/user/orders/${orderId}/comment/info`,
        method: 'GET'
      });
      this.setData({
        'mover.name': data.moverName,
        'mover.avatar': data.avatar
      });
    } catch (err) {
      console.error('获取师傅信息失败:', err);
    }
  },

  // 评分变更回调 [cite: 1, 2]
  onRateChange(e) { this.setData({ orderScore: e.detail }); },
  onMoverRateChange(e) { this.setData({ moverRate: e.detail }); },

  // 输入框回调 (评价内容可选，不强制校验内容长度) 
  onOrderInput(e) { this.setData({ orderContent: e.detail.value }); },
  onMoverInput(e) { this.setData({ moverContent: e.detail.value }); },

  async submitComment() {
    const { orderId, orderScore, orderContent, moverRate, moverContent } = this.data;

    // --- 校验逻辑 ---
    if (!orderId) {
      return wx.showToast({ title: '订单信息缺失', icon: 'none' });
    }
    if (orderScore === 0) {
      return wx.showToast({ title: '请给订单打个分吧', icon: 'none' });
    }
    if (moverRate === 0) {
      return wx.showToast({ title: '请给师傅打个分吧', icon: 'none' });
    }
    // 内容 orderContent 和 moverContent 为可选，不进行非空校验

    try {
      wx.showLoading({ title: '提交中...', mask: true });
      
      await request({
        url: '/user/orders/comment',
        method: 'POST',
        data: {
          orderId: Number(orderId),
          orderScore,
          orderContent,
          moverScore: moverRate,
          moverContent
        }
      });

      wx.hideLoading();
      wx.showToast({ title: '评价提交成功', icon: 'success' });

      setTimeout(() => {
        wx.navigateBack();
      }, 1500);

    } catch (msg) {
      wx.hideLoading();
      wx.showToast({ title: msg || '提交失败', icon: 'none' });
    }
  }
});