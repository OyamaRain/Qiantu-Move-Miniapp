const BASE_URL = "http://127.0.0.1:8080";

function request(options) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: BASE_URL + options.url,
      method: options.method || "GET",
      data: options.data || {},
      header: {
        token: wx.getStorageSync("token")
      },
      success: (res) => {
        if (res.data.code === 1) {
          resolve(res.data.data);
        } else {
          reject(res.data.msg);
        }
      },
      fail: reject
    });
  });
}

module.exports = {
  request
};
