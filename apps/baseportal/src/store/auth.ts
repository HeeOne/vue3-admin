import type { BasicUserInfo, Recordable } from '@vben/types';

import type { AuthApi } from '#/api';

import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { LOGIN_PATH } from '@vben/constants';
import { preferences } from '@vben/preferences';
import { resetAllStores, useAccessStore, useUserStore } from '@vben/stores';
import { formatDateTime } from '@vben/utils';

import { sha256 } from '@zhimi/utils';
import { ElNotification } from 'element-plus';
import { defineStore } from 'pinia';

import { loginApi, logoutApi, verifyTokenApi } from '#/api';
import { $t } from '#/locales';

export const useAuthStore = defineStore('auth', () => {
  const accessStore = useAccessStore();
  const userStore = useUserStore();
  const router = useRouter();

  function _mapApiUserInfo(apiUserInfo: AuthApi.ApiUserInfo): BasicUserInfo {
    return {
      userId: apiUserInfo.userid.toString(),
      realName: apiUserInfo.name,
      avatar: apiUserInfo.pic || '',
      homePath: apiUserInfo.homePath || '',
      roles: (apiUserInfo.rolename || '').split(','),
      ...apiUserInfo,
    };
  }

  const loginLoading = ref(false);

  /**
   * 异步处理登录操作
   * Asynchronously handle the login process
   * @param params 登录表单数据
   */
  async function authLogin(
    params: Recordable<any>,
    onSuccess?: () => Promise<void> | void,
  ) {
    // 异步处理用户登录操作并获取 accessToken
    let userInfo: BasicUserInfo | null = null;
    try {
      loginLoading.value = true;
      const { username, password } = params;
      const usernameTmp = username.toLowerCase();
      const timestr = formatDateTime(new Date()); // '{y}-{m}-{d} {h}:{i}:{s}'
      const passwordTmp = await sha256(password);
      const sign = await sha256(
        usernameTmp + passwordTmp + timestr + usernameTmp,
      );
      const apiParams: AuthApi.LoginParams = {
        userName: usernameTmp,
        timestamp: timestr,
        sign,
      };
      const apiResult = await loginApi(apiParams);
      console.log(apiResult);
      const { token, userinfo: apiUserInfo, returnMsg, returnCode } = apiResult;
      // eslint-disable-next-line no-restricted-syntax

      // 如果成功获取到 accessToken
      if (token && returnCode === '0') {
        // 将 accessToken 存储到 accessStore 中
        accessStore.setAccessToken(token);

        // 映射 API 用户信息到 Store 用户信息
        userInfo = _mapApiUserInfo(apiUserInfo);

        // 获取用户信息并存储到 accessStore 中
        // const accessCodes = await getAccessCodesApi();

        userStore.setUserInfo(userInfo);
        // accessStore.setAccessCodes(accessCodes);

        if (accessStore.loginExpired) {
          accessStore.setLoginExpired(false);
        } else {
          onSuccess
            ? await onSuccess?.()
            : await router.push(
                (userInfo as any).homePath || preferences.app.defaultHomePath,
              );
        }

        if (userInfo?.realName) {
          ElNotification({
            message: `${$t('authentication.loginSuccessDesc')}:${userInfo?.realName}`,
            title: $t('authentication.loginSuccess'),
            type: 'success',
          });
        }
      } else {
        ElNotification({
          message: returnMsg || $t('authentication.loginFailed'),
          type: 'error',
        });
      }
    } finally {
      loginLoading.value = false;
    }

    return {
      userInfo,
    };
  }

  async function logout(redirect: boolean = true) {
    try {
      await logoutApi();
    } catch {
      // 不做任何处理
    }
    resetAllStores();
    accessStore.setLoginExpired(false);

    // 回登录页带上当前路由地址
    await router.replace({
      path: LOGIN_PATH,
      query: redirect
        ? {
            redirect: encodeURIComponent(router.currentRoute.value.fullPath),
          }
        : {},
    });
  }

  async function fetchUserInfo() {
    const { userinfo: apiUserInfo } = await verifyTokenApi();
    // 映射 API 用户信息到 Store 用户信息
    const userInfo = _mapApiUserInfo(apiUserInfo);
    userStore.setUserInfo(userInfo);
    return userInfo;
  }

  function $reset() {
    loginLoading.value = false;
  }

  return {
    $reset,
    authLogin,
    fetchUserInfo,
    loginLoading,
    logout,
  };
});
