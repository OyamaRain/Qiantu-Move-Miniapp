import {request} from '../../utils/request'

Page({

  data: {
    activeTab: 0,
    orderList: [],
    page: 1,
    pageSize: 10,
    tabTypeMap: [1, 2, 3], // 1=全部 2=待服务 3=已完成
    statusTextMap: {
      0: '未支付',
      1: '已支付',
      2: '待接单',
      3: '待服务',
      4: '已完成',
      5: '已取消'
    }
  },

  handleTabBar(){
    if (this.getTabBar) {
      this.getTabBar().setData({
        active: 1
      });
    }
  },

  // tab 切换
  onTabChange(e) {
    this.setData({
      activeTab: e.detail.index,
      page: 1,
      orderList: []
    })
    this.loadOrders(true)
  },

    // 拉订单
    loadOrders(reset = false) {
      const tabType = this.data.tabTypeMap[this.data.activeTab]
  
      request({
        url: '/user/orders/list',
        data: {
          tabType,
          page: this.data.page,
          pageSize: this.data.pageSize
        }
      }).then(res => {
        const list = res.records || []
        this.setData({
          orderList: reset
            ? list
            : this.data.orderList.concat(list)
        })
      })
    },

// 新增：跳转到订单详情页面
goToDetail(e) {
  // 获取 wxml 中通过 data-id 绑定的订单 ID
  const orderId = e.currentTarget.dataset.id;
  
  if (orderId) {
    wx.navigateTo({
      // 跳转到详情页路径，并携带 orderId 参数
      url: `/pages/orderDetail/index?orderId=${orderId}`
    });
  } else {
    wx.showToast({
      title: '订单信息异常',
      icon: 'none'
    });
  }
},

  // 上拉加载
  onReachBottom() {
    this.setData({
      page: this.data.page + 1
    })
    this.loadOrders()
  },

  onShow() {
    this.handleTabBar()
  
    this.setData({
      page: 1,
      orderList: []
    })
  
    this.loadOrders(true)
  }
  
});
