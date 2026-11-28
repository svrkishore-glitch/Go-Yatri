import { useState, useEffect } from "react";
import toast from "react-hot-toast";

// Generate a random ID
const generateId = () => Math.random().toString(36).substr(2, 9);

export function useSavedPassengers() {
  const [passengers, setPassengers] = useState(() => {
    try {
      const saved = localStorage.getItem("goyatri_saved_passengers");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("goyatri_saved_passengers", JSON.stringify(passengers));
  }, [passengers]);

  const addPassenger = (passenger) => {
    const newPassenger = { ...passenger, id: generateId() };
    setPassengers((prev) => [...prev, newPassenger]);
    toast.success(`${passenger.name} added successfully!`);
    return newPassenger;
  };

  const updatePassenger = (id, updatedData) => {
    setPassengers((prev) => 
      prev.map(p => p.id === id ? { ...p, ...updatedData } : p)
    );
    toast.success("Passenger details updated!");
  };

  const deletePassenger = (id) => {
    setPassengers((prev) => prev.filter(p => p.id !== id));
    toast.success("Passenger removed");
  };

  return { passengers, addPassenger, updatePassenger, deletePassenger };
}
