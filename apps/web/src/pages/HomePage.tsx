import HomeSections, { HomePreview } from "@/components/home/HomeSections";
import { useHomeMotion } from "@/components/home/useHomeMotion";
import { LaserHero } from "@/components/ui/laser-focus-crypto-hero-section";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const HomePage = () => {
  const navigate = useNavigate();
  useHomeMotion();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      navigate('/markets');
    }
  }, [navigate]);

  return <LaserHero />;
};

export default HomePage;
