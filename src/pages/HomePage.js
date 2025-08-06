import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '../components/Header';
import Hero from '../components/Hero';
import CategoryFilter from '../components/CategoryFilter';
import ProductGrid from '../components/ProductGrid';
import Footer from '../components/Footer';
import ContactFloatingButton from '../components/ContactFloatingButton';
import ProductDetail from '../components/ProductDetail';
import { getAllProducts, getFeaturedProducts, getProductsByCategory } from '../utils/productService';
import { categories } from '../mock/categories';
import { useNavigate } from 'react-router-dom';

const HomePage = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [products, setProducts] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Cargar productos de Supabase
  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      try {
        const allProducts = await getAllProducts();
        setProducts(allProducts);
        
        const featured = allProducts.filter(p => p.featured); // Filtrar destacados localmente
        setFeaturedProducts(featured);
        
        if (selectedCategory === 'all') {
          setFilteredProducts(allProducts);
        } else {
          const categoryProducts = allProducts.filter(p => p.category === selectedCategory); // Filtrar por categoría localmente
          setFilteredProducts(categoryProducts);
        }
        
        setError(null);
      } catch (err) {
        console.error('Error fetching products:', err);
        setError('Error al cargar los productos. Por favor, recarga la página.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, [selectedCategory]); // Dependencia de selectedCategory para re-filtrar

  const handleCategoryChange = async (category) => {
    setSelectedCategory(category);
    // El useEffect de arriba se encargará de filtrar y actualizar filteredProducts
    
    // Scroll suave a la sección de productos
    document.getElementById('products-section').scrollIntoView({ 
      behavior: 'smooth',
      block: 'start'
    });
  };

  const handleLogoClick = () => {
    // Verificar si el administrador está logueado
    const isAdminLoggedIn = localStorage.getItem('adminLoggedIn') === 'true';
    if (isAdminLoggedIn) {
      navigate('/admin');
    }
  };

  const handleProductClick = (product) => {
    setSelectedProduct(product);
  };

  return (
    <motion.div 
      className="min-h-screen bg-white pb-16 md:pb-0" // Añadido padding-bottom para el menú móvil
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
    >
      <Header 
        onLogoClick={handleLogoClick}
        onCategoryChange={handleCategoryChange}
      />
      
      <main>
        <Hero />
        
        {!isLoading && featuredProducts.length > 0 && (
          <FeaturedProducts products={featuredProducts} onProductClick={handleProductClick} />
        )}
        
        <CategoryFilter 
          categories={categories}
          selectedCategory={selectedCategory}
          onCategoryChange={handleCategoryChange}
        />
        
        <div id="products-section">
          <ProductGrid 
            products={filteredProducts}
            selectedCategory={selectedCategory}
            onProductClick={handleProductClick}
            isLoading={isLoading}
            error={error}
          />
        </div>
      </main>
      
      <Footer />
      
      {/* Navegación inferior para móviles */}
      <MobileBottomNav />
      
      {/* Botón flotante de contacto */}
      <ContactFloatingButton />

      {/* Modal de detalle de producto */}
      <AnimatePresence>
        {selectedProduct && (
          <ProductDetail 
            product={selectedProduct} 
            onClose={() => setSelectedProduct(null)} 
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default HomePage;