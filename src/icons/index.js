// Centralized icon library for Thye Loong app
import {
    FaHome,
    FaShoppingCart,
    FaBox,
    FaStore,
    FaFire,
    FaTag,
    FaSearch,
    FaCreditCard,
    FaMapMarkerAlt,
    FaPhone,
    FaUtensils,
    FaWineBottle,
    FaAppleAlt,
    FaBreadSlice,
    FaCouch,
    FaHeart,
    FaUser,
    FaMobileAlt,
    FaDollarSign,
    FaMoneyBillWave,
    FaPercentage,
    FaArrowRight,
    FaCheck
} from 'react-icons/fa';

import {
    IoSparkles,
    IoBagHandle
} from 'react-icons/io5';

import {
    MdLocalGroceryStore,
    MdDeliveryDining
} from 'react-icons/md';

// Export all icons with descriptive names
export const Icons = {
    // General
    Home: FaHome,
    Store: FaStore,
    ShoppingCart: FaShoppingCart,
    Bag: IoBagHandle,
    Box: FaBox,
    Search: FaSearch,
    User: FaUser,
    Heart: FaHeart,
    Phone: FaPhone,
    MapMarker: FaMapMarkerAlt,

    // Special features
    Fire: FaFire,
    Sparkles: IoSparkles,
    Tag: FaTag,

    // Payment
    CreditCard: FaCreditCard,
    Mobile: FaMobileAlt,
    Money: FaMoneyBillWave,
    Dollar: FaDollarSign,
    Percent: FaPercentage,

    // Categories
    Food: FaUtensils,
    Drinks: FaWineBottle,
    Snacks: FaBreadSlice,
    FreshProduce: FaAppleAlt,
    Household: FaCouch,
    GroceryStore: MdLocalGroceryStore,
    Delivery: MdDeliveryDining,
    ArrowRight: FaArrowRight,
    Check: FaCheck,
};

export default Icons;
