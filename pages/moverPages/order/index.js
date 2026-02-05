const { request } = require('../../../utils/request.js');
import Toast from '@vant/weapp/toast/toast';

Page({
  data: {
    activeTab: 0,
    orderList: [],
    page: 1,
    pageSize: 10,
    // 映射 Tab 索引到接口路径
    statusPath: ['pending', 'ongoing', 'completed']
  },

  onLoad() {
    this.fetchOrderList();
  },

  onTabChange(event) {
    this.setData({
      activeTab: event.detail.index,
      orderList: [],
      page: 1
    }, () => {
      this.fetchOrderList();
    });
  },

  async fetchOrderList() {
    const type = this.data.statusPath[this.data.activeTab];
    Toast.loading({ message: '加载中...', forbidClick: true });

    try {
      const res = await request({
        url: `/mover/order/list/${type}`,
        method: 'GET',
        data: {
          page: this.data.page,
          pageSize: this.data.pageSize
        }
      });
      
      // 后端返回的是 PageResult，其中的 records 是 Order 列表
      this.setData({
        orderList: res.records || []
      });
      Toast.clear();
    } catch (err) {
      Toast.fail(err || '加载失败');
    }
  },

  // 接单
  async handleAccept(e) {
    const id = e.currentTarget.dataset.id;
    try {
      await request({
        url: `/mover/order/dispatch/${id}/accept`,
        method: 'POST'
      });
      Toast.success('已接单');
      this.fetchOrderList();
    } catch (err) {
      Toast.fail(err || '接单失败');
    }
  },

  // 拒单
  async handleReject(e) {
    const id = e.currentTarget.dataset.id;
    try {
      await request({
        url: `/mover/order/dispatch/${id}/reject`,
        method: 'POST'
      });
      Toast.success('已拒绝');
      this.fetchOrderList();
    } catch (err) {
      Toast.fail(err || '操作失败');
    }
  },

goToDetail(e) {
  // 从 dataset 中获取 wxml 传过来的 id 
  const orderId = e.currentTarget.dataset.id;

  wx.navigateTo({
    // 将 orderId 作为查询参数传递给详情页 
    url: `/pages/moverPages/orderDetail/index?orderId=${orderId}`
  });
}
});