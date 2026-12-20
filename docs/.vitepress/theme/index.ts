import type { Theme } from 'vitepress';
import DefaultTheme from 'vitepress/theme';
import Layout from './Layout.vue';
import './styles/tokens.css';
import './styles/custom.css';

import HomePage from './components/HomePage.vue';
import AffiliateLink from './components/AffiliateLink.vue';
import BrandLogoBadge from './components/BrandLogoBadge.vue';
import HeroVisual3D from './components/HeroVisual3D.vue';
import KuailiSpotlight from './components/KuailiSpotlight.vue';
import BrandRankingTable from './components/BrandRankingTable.vue';
import PlanMatrix from './components/PlanMatrix.vue';
import CompareTool from './components/CompareTool.vue';
import OnboardingPathTool from './components/OnboardingPathTool.vue';
import ClientMatrixTool from './components/ClientMatrixTool.vue';
import TroubleshootCenter from './components/TroubleshootCenter.vue';
import PriceCalculator from './components/PriceCalculator.vue';
import CouponBoard from './components/CouponBoard.vue';
import FaqAccordion from './components/FaqAccordion.vue';
import BrandProfileView from './components/BrandProfileView.vue';

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('HomePage', HomePage);
    app.component('AffiliateLink', AffiliateLink);
    app.component('BrandLogoBadge', BrandLogoBadge);
    app.component('HeroVisual3D', HeroVisual3D);
    app.component('KuailiSpotlight', KuailiSpotlight);
    app.component('BrandRankingTable', BrandRankingTable);
    app.component('PlanMatrix', PlanMatrix);
    app.component('CompareTool', CompareTool);
    app.component('OnboardingPathTool', OnboardingPathTool);
    app.component('ClientMatrixTool', ClientMatrixTool);
    app.component('TroubleshootCenter', TroubleshootCenter);
    app.component('PriceCalculator', PriceCalculator);
    app.component('CouponBoard', CouponBoard);
    app.component('FaqAccordion', FaqAccordion);
    app.component('BrandProfileView', BrandProfileView);
  },
} satisfies Theme;
