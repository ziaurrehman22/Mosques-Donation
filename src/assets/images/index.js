import heroMosque from './hero-mosque.jpg';
import mosqueIslamabad from './mosque-islamabad.jpg';
import mosqueKarachi from './mosque-karachi.jpg';
import mosqueHeritage from './mosque-heritage.jpg';
import reqCarpet from './req-carpet.jpg';
import reqFansLights from './req-fans-lights.jpg';
import reqWaterCooler from './req-water-cooler.jpg';

export const IMAGES = {
  heroMosque,
  mosqueIslamabad,
  mosqueKarachi,
  mosqueHeritage,
  reqCarpet,
  reqFansLights,
  reqWaterCooler,
};

export function getCategoryImage(category) {
  switch (category) {
    case 'Carpets':
    case 'Prayer Mats':
      return reqCarpet;
    case 'Fans':
    case 'Lights and Bulbs':
    case 'Air Conditioners':
    case 'Sound Systems':
      return reqFansLights;
    case 'Water Coolers':
      return reqWaterCooler;
    case 'Construction':
    case 'Renovation':
      return mosqueHeritage;
    default:
      return heroMosque;
  }
}
