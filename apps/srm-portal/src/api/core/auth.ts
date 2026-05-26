import {
  authRequestClient,
  baseRequestClient,
  requestClient,
} from '#/api/request';

export namespace AuthApi {
  /** 登录接口参数 */
  export interface LoginParams {
    sign: string;
    timestamp: string;
    userName: string;
  }

  export interface ApiUserInfo {
    userid: number;
    username: string;
    name: string;
    pic?: string;
    homePath?: string;
    [key: string]: any;
  }

  /** 登录接口返回值 */
  export interface LoginResult {
    returnCode: string;
    returnMsg: string;
    token: string;
    userinfo: ApiUserInfo;
  }

  export interface RefreshTokenResult {
    data: string;
    status: number;
  }
}

/**
 * 登录，并且返回userInfo
 */
export async function loginApi(data: AuthApi.LoginParams) {
  return authRequestClient.post<AuthApi.LoginResult>('/authorize', data, {
    responseReturn: 'body',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });
}
/**
 * 验证token是否有效，并且返回userInfo
 */
export async function verifyTokenApi() {
  return authRequestClient.get<AuthApi.LoginResult>('/token', {
    responseReturn: 'body',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });
}

/**
 * 刷新accessToken
 */
export async function refreshTokenApi() {
  return baseRequestClient.post<AuthApi.RefreshTokenResult>('/auth/refresh', {
    withCredentials: true,
  });
}

/**
 * 退出登录
 */
export async function logoutApi() {
  return baseRequestClient.post('/auth/logout', {
    withCredentials: true,
  });
}

/**
 * 获取用户权限码
 */
export async function getAccessCodesApi() {
  return requestClient.get<string[]>('/auth/codes');
}
