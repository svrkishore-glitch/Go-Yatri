export const ticketTemplateConfig = {
  brandName: "GoYatri",
  supportEmail: "support@goyatri.com",
  supportPhone: "+91 98765 43210",
  modes: {
    bus: {
      title: "Bus E-Ticket",
      primaryFields: ["Operator", "Bus Type", "Boarding Point", "Dropping Point", "Seats"],
    },
    train: {
      title: "Train E-Ticket",
      primaryFields: ["Train", "PNR", "Coach", "Berth", "Class", "Quota"],
    },
    flight: {
      title: "Flight E-Ticket",
      primaryFields: ["Airline", "Flight No.", "Airports", "Cabin", "Terminal", "Gate"],
    },
  },
};
