import request from './request';

//用户登录
export const userLogin = (data) => {
  return request({
    url: `/api/user/login?email=${data.email}&password=${data.password}`,
    method: 'get',
    needToken: false,  // 不需要 token
  });
};

//用户注册
export const userRegister = (data) => {
  return request({
    url: `/api/user/register`,
    method: 'post',
    data: {
      code: data.code,
      email: data.email,
      password: data.password
    },
    needToken: false,  // 不需要 token
  });
};

//用户发送验证码
export const sendVeriCode = (data) => {
  return request({
    url: `/api/user/request-code?email=${data}`,
    method: 'post',
    needToken: false,  // 不需要 token
  });
};

//用户修改密码
export const userChangePassword = (data) => {
  return request({
    url: `/api/user/reset`,
    method: 'post',
    data: {
      code: data.code,
      email: data.email,
      password: data.password
    },
    needToken: false,  // 不需要 token
  });
};

// 获取项目列表
export const getProjectList = () => {
  return request({
    url: '/api/project',
    method: 'get',
    needToken: true,  // 需要 token
  });
};

// 修改项目状态 
export const updateProjectStatus = (encodedId) => {
  return request({
    url: `/api/project/status?encodedId=${encodedId}`,
    method: 'put',
    needToken: true,  // 需要 token
  });
};


// 获取项目信息
export const getProjectInfo = (projectId) => {
  return request({
    url: `/api/survey/detail?encodedId=${projectId}`,
    method: 'get',
    needToken: true,  // 需要 token
  });
};

// 下载问卷收集内容
export const downloadQuestionnaireResponses = (questionnaireId) => {
  return request({
    url: `/api/project/download?encodedId=${questionnaireId}`,
    method: 'get',
    needToken: true,  // 需要 token
  });
};

// 获取问卷内容 
export const getQuestionnaireContent = (questionnaireId) => {
  return request({
    url: `/api/survey?encodedId=${questionnaireId}`,
    method: 'get',
    needToken: true,  // 需要 token
  });
};

// SurveyPage
// 获取调查信息
export const getSurveyInfo = (encodedId) => {
  return request({
    url: '/api/survey/detail?encodedId=' + encodedId,
    method: 'get',
    needToken: false
  });
};
// 提交标点及问卷
export const submitPoints = (encodedId, points) => {
  return request({
    url: '/api/answer',
    method: 'post',
    needToken: false,
    data: {
      encodedId: encodedId,
      points: points
    }
  });
};
// 获取问卷信息
export const getQuestionInfo = (encodedId) => {
  return request({
    url: '/api/survey?encodedId=' + encodedId,
    method: 'get',
    needToken: false
  });
};

// EditQFrame
// 修改项目问卷
export const uploadQuestionInfo = (data) => {
  console.log(data)
  return request({
    url: '/api/project',
    method: 'put',
    needToken: true,
    data: {
      encodedId: data.encodedId,
      surveysFormDTOs: data.surveysFormDTOs
    }
  });
};

// 创建项目
export const createProject = (projectData) => {
  return request({
    url: '/api/project/create',
    method: 'post',
    data: projectData,  // 包含创建项目信息
    needToken: true,  // 需要 token
  });
};

//管理员请求
//获取项目信息
export const managerGetProjects = (params) => {
  // 过滤掉 params 中值为 undefined、null 或空字符串的项
  const queryParams = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '') // 只关心 value，忽略 key
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');

  // 构建完整的 URL
  const url = queryParams ? `/api/admin/project?${queryParams}` : '/api/admin/project';
  console.log('请求url:',url);
  return request({
    url: url,
    method: 'get',
    needToken: true,
  });
}

//修改项目状态
export const managerFixProject = (params) => {
  return request({
    url: `/api/admin/project?projectId=${params.projectId}&status=${params.status}`,
    method: `put`,
    needToken: true,
  });
}

//获取用户信息
export const managerGetUsers = (params) => {
  // 过滤掉 params 中值为 undefined、null 或空字符串的项
  const queryParams = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '') // 只关心 value，忽略 key
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');

  // 构建完整的 URL
  const url = queryParams ? `/api/admin/user?${queryParams}` : '/api/admin/user';
  console.log('请求url:',url);
  return request({
    url: url,
    method: 'get',
    needToken: true,
  });
}

//修改用户状态
export const managerFixUser = (params) => {
  return request({
    url: `/api/admin/user?userId=${params.userId}&status=${params.status}`,
    method: `put`,
    needToken: true,
  });
}



