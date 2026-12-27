import { initImageFade, initScrollReveal } from './modules/scrollEffects';
import './styles/main.css';
import { initBookingModal } from './modules/bookingModal';
import { initHeader } from './modules/header';
import { initMap } from './modules/map';
import { initMenuTabs } from './modules/menuTabs';
import { initPromoSlider } from './modules/promoSlider';
import { initTheme } from './modules/theme';
import { installDemoApiInterceptor } from './lib/demoApi';
import { initDemoTelegramWidget } from './modules/demoTelegram';
import { initDemoBanner } from './modules/demoBanner';

installDemoApiInterceptor();
initDemoTelegramWidget();
initDemoBanner();

initTheme();
initHeader();
initPromoSlider();
initMenuTabs();
initBookingModal();
initMap();

initImageFade();
initScrollReveal();
