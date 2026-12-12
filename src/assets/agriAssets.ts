import heroOrganicHarvest from './images/hero_organic_harvest_1791568854320.jpg';
import cropDoctorLeafScan from './images/crop_doctor_leaf_scan_1791568867048.jpg';
import freshMandiProduce from './images/fresh_mandi_produce_1791568878402.jpg';
import farmerProfilePortrait from './images/farmer_profile_portrait_1791568889913.jpg';
import tomatoHarvestCrate from './images/tomato_harvest_crate_1797057112924.jpg';
import greenSpinachBunch from './images/green_spinach_bunch_1797057113996.jpg';
import goldenWheatSack from './images/golden_wheat_sack_1797057116101.jpg';
import a2CowMilk from './images/a2_cow_milk_1797069272551.jpg';
import freshPotatoBasket from './images/fresh_potato_basket_1797069271246.jpg';
import redOnionHarvest from './images/red_onion_harvest_1797069270852.jpg';
import organicFarmInputs from './images/organic_farm_inputs_1797069271578.jpg';

export const AGRI_IMAGES = {
  heroOrganicHarvest,
  cropDoctorLeafScan,
  freshMandiProduce,
  farmerProfilePortrait,
  tomatoHarvestCrate,
  greenSpinachBunch,
  goldenWheatSack,
  a2CowMilk,
  freshPotatoBasket,
  redOnionHarvest,
  organicFarmInputs
};

export function getProduceImage(productId?: string, name?: string, category?: string): string {
  const n = (name || '').toLowerCase();
  const id = (productId || '').toLowerCase();
  const cat = (category || '').toLowerCase();

  if (id === 'prod-1' || n.includes('tomato')) return tomatoHarvestCrate;
  if (id === 'prod-3' || n.includes('potato') || n.includes('aloo')) return freshPotatoBasket;
  if (id === 'prod-4' || n.includes('onion') || n.includes('pyaaz')) return redOnionHarvest;
  if (id === 'prod-7' || cat === 'dairy' || n.includes('milk') || n.includes('ghee') || n.includes('paneer') || n.includes('egg')) {
    return a2CowMilk;
  }
  if (id === 'prod-2' || n.includes('palak') || n.includes('spinach') || n.includes('coriander') || n.includes('dhaniya') || n.includes('chilli') || cat === 'herbs') {
    return greenSpinachBunch;
  }
  if (id === 'prod-6' || n.includes('wheat') || n.includes('corn') || n.includes('makka') || n.includes('soybean') || n.includes('mustard') || n.includes('atta') || cat === 'grains') {
    return goldenWheatSack;
  }
  if (cat === 'staples' || cat === 'materials' || n.includes('vermicompost') || n.includes('honey') || n.includes('jaggery') || n.includes('gur') || n.includes('oil') || n.includes('fodder')) {
    return organicFarmInputs;
  }
  if (cat === 'vegetables' || cat === 'fruits') {
    return freshMandiProduce;
  }
  return freshMandiProduce;
}
