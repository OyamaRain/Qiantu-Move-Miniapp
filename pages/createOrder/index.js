const { request } = require('../../utils/request');

Page({
  data: {
    moveType: 'city',

    serviceList: [],

    serviceOptions: [],

    showPicker: false,
    currentTime: Date.now(),
    minDate: Date.now(),
    appointmentTimeText: '',

    totalPrice: '0'
  },

  onLoad() {
    // 页面加载时获取后端服务列表
    this.fetchServiceItems();
  },

  async fetchServiceItems() {
    try {
      const res = await request({
        url: '/user/item/list',
        method: 'GET',
        data: {
          page: 1,
          pageSize: 100
        }
      });

      // 这里的 res 已经是 res.data.data 了（根据你的工具类封装）
      const records = res.records || [];
      
      // 映射后端字段到组件需要的格式
      const options = records.map(item => ({
        text: item.name, // 对应接口参数名
        value: item.id,             // 假设后端返回 id
        price: item.price           // 建议同时保存单价，方便后续计算总价
      }));

      this.setData({ serviceOptions: options });

      // 在 fetchServiceItems 成功回调里
      console.log('后端返回的原始列表:', res.records);
      console.log('映射后的 serviceOptions:', options);
    } catch (err) {
      wx.showToast({
        title: err || '加载服务失败',
        icon: 'none'
      });
    }
  },

  onMoveTypeChange(e) {
    this.setData({ moveType: e.detail })
    this.calculatePrice()
  },

  addService() {
    // 1. 检查是否已经成功加载了后端服务列表
    if (this.data.serviceOptions.length === 0) {
      wx.showToast({ title: '服务列表加载中', icon: 'none' });
      return;
    }
  
    // 2. 取出后端返回的第一条服务的真实 ID
    const defaultServiceId = this.data.serviceOptions[0].value;
  
    this.setData({
      // 3. 使用真实 ID 替换原本硬编码的 1 
      serviceList: [...this.data.serviceList, { 
        serviceId: defaultServiceId, 
        count: 1 
      }]
    });
    
    this.calculatePrice();
  },

  onServiceChange(e) {
    const index = e.currentTarget.dataset.index
    const list = this.data.serviceList
    list[index].serviceId = e.detail
    this.setData({ serviceList: list })
    this.calculatePrice()
  },

  onCountChange(e) {
    const index = e.currentTarget.dataset.index;
    const count = e.detail;
    let list = this.data.serviceList;
  
    if (count === 0) {
      // 弹出确认框
      wx.showModal({
        title: '提示',
        content: '确定要删除这项服务吗？',
        success: (res) => {
          if (res.confirm) {
            // 用户点击确定，执行删除
            list.splice(index, 1);
            this.setData({ serviceList: list });
            this.calculatePrice();
            
            wx.showToast({ title: '已移除', icon: 'none' });
          } else if (res.cancel) {
            // 用户点击取消，将步进器的值恢复为 1
            // 注意：必须 setData 才能让组件界面回跳
            this.setData({ serviceList: list }); 
          }
        }
      });
    } else {
      // 正常修改数量
      list[index].count = count;
      this.setData({ serviceList: list });
      this.calculatePrice();
    }
  },

  showTimePicker() {
    this.setData({ showPicker: true })
  },

  onTimeConfirm(e) {
    const time = new Date(e.detail);
    
    // 格式化函数：确保数字是两位数
    const formatNumber = n => n.toString().padStart(2, '0');
  
    const year = time.getFullYear();
    const month = formatNumber(time.getMonth() + 1);
    const day = formatNumber(time.getDate());
    const hour = formatNumber(time.getHours());
    const minute = formatNumber(time.getMinutes());
  
    // 组合成标准格式：YYYY-MM-DD HH:mm:00
    const text = `${year}-${month}-${day} ${hour}:${minute}:00`;
  
    this.setData({
      appointmentTimeText: text,
      showPicker: false
    });
  },

  onTimeCancel() {
    this.setData({ showPicker: false })
  },

  calculatePrice() {
    let price = 0; // 基础费 
    
    this.data.serviceList.forEach(item => {
      // 从已加载的选项中匹配当前项的价格
      const option = this.data.serviceOptions.find(opt => opt.value === item.serviceId);
      const unitPrice = option ? option.price : 0;
      price += item.count * unitPrice;
    });

    this.setData({ totalPrice: price }); // 
  },

  async submitOrder() {

    // 1. 基础校验
    if (!this.data.appointmentTimeText) {
      return wx.showToast({ title: '请选择预约时间', icon: 'none' });
    }
    if (this.data.serviceList.length === 0) {
      return wx.showToast({ title: '请添加至少一项服务', icon: 'none' });
    }

    // 2. 构造 orderItems 数据
    // 需要根据 serviceList 里的 id 去 serviceOptions 里找对应的 price
    const orderItems = this.data.serviceList.map(item => {
      const option = this.data.serviceOptions.find(opt => opt.value === item.serviceId);
      return {
        serviceItemId: item.serviceId,
        quantity: item.count,
        price: option ? option.price : 0 // 从选项中获取实时单价
      };
    });

    // 在 submitOrder 最开始
    console.log('准备提交的 orderItems:', orderItems);

    // 3. 构造请求参数 (根据接口文档要求)
    const orderData = {
      moveType: this.data.moveType === 'city' ? 1 : 2, // 假设后端 1为同城 2为跨城
      startAddressId: "1", // 按要求写死
      endAddressId: "2",   // 按要求写死
      appointmentTime: this.data.appointmentTimeText,
      orderItems: orderItems
      // userId 通常后端从 token 解析，如必须传可填 0 或从本地缓存取
    };

    wx.showLoading({ title: '正在提交...', mask: true });

    try {
      const res = await request({
        url: '/user/orders/submit',
        method: 'POST',
        data: orderData
      });

      // 这里的 res 包含后端返回的 OrderVO 对象
      const orderId = res.id; 

      wx.showToast({
        title: '下单成功',
        icon: 'success',
        duration: 1500,
        success: () => {
          // 延迟跳转，让用户看清“下单成功”的提示
          setTimeout(() => {
            wx.navigateTo({
              // 跳转到详情页，并携带 orderId 参数
              url: `/pages/orderDetail/index?orderId=${orderId}`
            });
          }, 1500);
        }
      });

    } catch (err) {
      wx.hideLoading();
      wx.showToast({
        title: err || '下单失败',
        icon: 'none'
      });
    }
  }
})
