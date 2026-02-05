// 1. 引入封装好的请求工具
const { request } = require('../../utils/request.js'); // 请根据你 request.js 的实际路径修改

Page({
  data: {
    name: '',
    phone: ''
  },

  onNameInput(e) {
    this.setData({ name: e.detail.value })
  },

  onPhoneInput(e) {
    this.setData({ phone: e.detail.value })
  },

  async onSubmit() {
    const { name, phone } = this.data

    // 表单校验
    if (!name || !phone) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      })
      return
    }

    // 手机号格式简单校验
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      wx.showToast({
        title: '手机号格式错误',
        icon: 'none'
      })
      return
    }

    wx.showLoading({ title: '提交中...' })

    try {
      // 2. 调用后端接口
      await request({
        url: '/user/userInfo/apply',
        method: 'POST',
        data: {
          name: name,
          phone: phone
        }
      });

      // 3. 提交成功处理
      wx.hideLoading();
      wx.showToast({
        title: '提交成功',
        icon: 'success',
        duration: 2000
      });

      // 延迟跳转或清空表单（可选）
      setTimeout(() => {
        wx.navigateBack(); 
      }, 2000);

    } catch (error) {
      // 4. 错误处理
      wx.hideLoading();
      wx.showToast({
        title: error || '提交失败',
        icon: 'none'
      });
    }
  }
})