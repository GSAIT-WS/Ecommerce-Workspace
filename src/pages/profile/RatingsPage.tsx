import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Star } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";

const RatingsPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 py-6 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto max-w-2xl"
        >
          {/* Header */}
          <div className="mb-6 flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/profile")}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold">Ratings & Reviews</h1>
              <p className="text-sm text-muted-foreground">
                Reviews you submit for your orders
              </p>
            </div>
          </div>

          {/* Empty state */}
          <div className="rounded-xl bg-card p-8 text-center shadow-sm">
            <Star className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 font-semibold">No reviews yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Reviews you submit after receiving an order will appear here.
            </p>
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
};

export default RatingsPage;
