import { createRouter, createWebHistory } from 'vue-router';
import HomePage from '@/views/HomePage.vue';
import AboutPage from '@/views/AboutPage.vue';
import HelpPage from '@/views/HelpPage.vue';
import SurveyPage from '@/views/SurveyPage.vue';
import LoginPage from '@/views/LoginPage.vue';
import UserPage from '@/views/UserPage.vue';
import ThankPage from '@/views/ThankPage.vue';
import NotFoundPage from '@/views/NotFoundPage.vue';
import ManagerPage from '@/views/ManagerPage.vue';
import OldHome from '@/views/OldHome.vue';
import ScopePage from '@/views/ScopePage.vue';

const routes = [
  {
    path: '/',
    name: 'HomePage',
    component: HomePage,
  },
  {
    path: '/survey/:encodedId/:preview',
    name: 'SurveyPage',
    component: SurveyPage,
  },
  {
    path: '/scope/:encodedId',
    name: 'ScopePage',
    component: ScopePage,
  },
  {
    path: '/about',
    name: 'AboutPage',
    component: AboutPage,
  },
  {
    path: '/help',
    name: 'HelpPage',
    component: HelpPage,
  },
  {
    path: '/login',
    name: 'LoginPage',
    component: LoginPage,
  },
  {
    path: '/user',
    name: 'UserPage',
    component: UserPage,
  },
  {
    path: '/thank',
    name: 'ThankPage',
    component: ThankPage,
  },
  {
    path: '/manager',
    name: 'ManagerPage',
    component: ManagerPage,
  },
  {
    path: '/mapsurvey',
    name: 'OldHome',
    component: OldHome,
  },
  {
    path: "/:pathMatch(.*)*", // 捕获所有未匹配路由
    name: "NotFound",
    component: NotFoundPage
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;