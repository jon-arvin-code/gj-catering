import React, { useState } from "react";
import { ContentProvider } from "./context/ContentContext.jsx";
import Nav from "./components/Nav.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./components/Home.jsx";
import FoodSets from "./components/FoodSets.jsx";
import WeddingPackages from "./components/WeddingPackages.jsx";
import Builder from "./components/Builder.jsx";
import Booking from "./components/Booking.jsx";
import Gallery from "./components/Gallery.jsx";
import Contact from "./components/Contact.jsx";
import Admin from "./components/Admin.jsx";

const initialBuilderState = {
  eventType: "",
  guestCount: 100,
  foodSetId: null,
  weddingPackageId: null,
  addons: {},
  furniture: {},
  venueType: "",
  travelZoneId: "zone-banna",
  theme: "",
};

export default function App() {
  const [tab, setTab] = useState("home");
  const [selectedFoodSetId, setSelectedFoodSetId] = useState(null);
  const [builderState, setBuilderState] = useState(initialBuilderState);
  const [lastQuote, setLastQuote] = useState(null);

  const openFoodSet = (id) => {
    setSelectedFoodSetId(id);
    setTab("food-sets");
    window.scrollTo({ top: 0 });
  };

  const goToBuilder = (foodSetId, weddingPackageId) => {
    setBuilderState((prev) => ({
      ...prev,
      foodSetId: foodSetId ?? prev.foodSetId,
      weddingPackageId: weddingPackageId ?? prev.weddingPackageId,
    }));
    setTab("builder");
    window.scrollTo({ top: 0 });
  };

  const goToBooking = (quote) => {
    setLastQuote(quote);
    setTab("booking");
    window.scrollTo({ top: 0 });
  };

  return (
    <ContentProvider>
    <div className="font-body">
      <Nav tab={tab} setTab={setTab} />

      {tab === "home" && <Home setTab={setTab} openFoodSet={openFoodSet} />}

      {tab === "food-sets" && (
        <FoodSets
          setTab={setTab}
          selectedId={selectedFoodSetId}
          openFoodSet={openFoodSet}
          goToBuilder={(id) => goToBuilder(id, null)}
        />
      )}

      {tab === "weddings" && <WeddingPackages goToBuilder={goToBuilder} />}

      {tab === "builder" && (
        <Builder builderState={builderState} setBuilderState={setBuilderState} goToBooking={goToBooking} />
      )}

      {tab === "booking" && <Booking builderState={builderState} quote={lastQuote} />}

      {tab === "gallery" && <Gallery />}

      {tab === "contact" && <Contact setTab={setTab} />}

      {tab === "admin" && <Admin />}

      <Footer setTab={setTab} />
    </div>
    </ContentProvider>
  );
}
