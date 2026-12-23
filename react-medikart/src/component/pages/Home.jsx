import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import ProductList from "../common/ProductList";
import Pagination from "../common/Pagination";
import ApiService from "../../service/ApiService";
import {
  Box,
  Card,
  CardContent,
  Container,
  Grid,
  Skeleton,
  Typography,
} from "@mui/material";

const ProductLoadingSkeleton = () => (
  <Grid container spacing={3} justifyContent="center">
    {Array.from({ length: 8 }).map((_, index) => (
      <Grid
        item
        xs={12}
        sm={6}
        md={4}
        lg={3}
        key={index}
        sx={{ display: "flex", justifyContent: "center" }}
      >
        <Card
          sx={{
            width: "230px",
            height: "420px",
            borderRadius: "18px",
            overflow: "hidden",
          }}
        >
          <Skeleton variant="rectangular" height={182} animation="wave" />
          <CardContent>
            <Skeleton variant="text" width="80%" height={30} />
            <Skeleton variant="text" width="100%" />
            <Skeleton variant="text" width="45%" height={32} />
            <Box sx={{ mt: 2 }}>
              <Skeleton variant="rounded" width="100%" height={38} />
            </Box>
          </CardContent>
        </Card>
      </Grid>
    ))}
  </Grid>
);

const Home = () => {
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchProducts = async () => {
      // Keep already-rendered products visible during later searches/page changes.
      // The skeleton is only needed for the first catalogue load.
      if (products.length === 0) {
        setLoading(true);
      }
      setError(null);

      try {
        let allProducts = [];
        const queryparams = new URLSearchParams(location.search);
        const searchItem = queryparams.get("search");

        if (searchItem) {
          const response = await ApiService.searchProducts(searchItem);
          allProducts = response.productList || [];
        } else {
          const response = await ApiService.getAllProducts();
          allProducts = response.productList || [];
        }

        setTotalPages(Math.ceil(allProducts.length / itemsPerPage));
        setProducts(
          allProducts.slice(
            (currentPage - 1) * itemsPerPage,
            currentPage * itemsPerPage
          )
        );
      } catch (error) {
        setError(
          error.response?.data?.message ||
            error.message ||
            "Unable to fetch products"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
    // products is intentionally not a dependency: this effect should run only
    // when the search query or page changes, not when the fetched data updates.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search, currentPage]);

  return (
    <Container
      maxWidth={false}
      sx={{
        flex: 1,
        paddingTop: 4,
        paddingBottom: 4,
        minHeight: "100vh",
        background: "linear-gradient(to bottom, #f8fbff, #eef4ff)",
      }}
    >
      {loading && products.length === 0 ? (
        <ProductLoadingSkeleton />
      ) : error ? (
        <Typography variant="h6" color="error">
          {error}
        </Typography>
      ) : (
        <div>
          <ProductList products={products} />
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) => setCurrentPage(page)}
          />
        </div>
      )}
    </Container>
  );
};

export default Home;
