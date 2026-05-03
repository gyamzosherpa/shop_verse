import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { setWishlist } from '@/store/slices/otherSlices';
import ProductCard from '@/components/common/ProductCard';
import api from '@/utils/api';

export default function WishlistPage() {
  const dispatch = useDispatch();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api.get('/wishlist').then(({ data }) => {
      setProducts(data.wishlist);
      dispatch(setWishlist(data.wishlist));
    });
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">My Wishlist</h1>
      {products.length === 0 ? (
        <div className="text-center py-24">
          <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Your wishlist is empty</h2>
          <Link to="/products" className="btn-primary inline-block mt-4">Discover Products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
        </div>
      )}
    </div>
  );
}
