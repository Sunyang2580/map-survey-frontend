import axios from 'axios';

// 创建一个 axios 实例
const service = axios.create({
  baseURL: 'http://47.107.118.212:8790',
  // baseURL: 'http://localhost:8790',
  // baseURL:'http://127.0.0.1:4523/m1/5701173-5384624-default',
  timeout: 5000, // 请求超时时间
});

// 请求拦截器
service.interceptors.request.use(
  config => {
    // 判断是否需要 token
    if (config.needToken !== false) {
      // 获取 token，如果有的话
      const token = localStorage.getItem('userToken');
      if (token) {
        config.headers['Authorization'] = `${token}`;
        console.log('登录状态检验Token:',token);
      }
    }
    return config;
  },
  error => {
    console.error(error);
    return Promise.reject(error);
  }
);

// 响应拦截器
service.interceptors.response.use(
  response => {
    // 对响应数据进行处理
    return response;
  },
  error => {
    // 响应错误处理
    const { response } = error;
    
    if (response) {
      // token 过期或验证失败的状态码是 401
      if ((response.status === 401 && response.data.code === 40101)||(response.status === 403 && response.data.code === 40300)) {
        // 提示用户
        alert(response.data.message);
        
        // 清除本地存储中的 token
        localStorage.removeItem('userToken');
        localStorage.removeItem('userEmail');
        
        // 刷新页面
        // 跳转到登录页面 
        window.location.href = '/login'; // 根据实际的登录页面路径修改
      }
    }
    
    // 其他错误处理,由后续catch处理
    console.error(error);
    return Promise.reject(error);
  }
);

export default service;
