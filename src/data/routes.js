export const BUS_ROUTES = [
    { id: 5, location: "POOTHOTTA", time: "6:45 AM", fee: 50 },
    { id: 6, location: "AROOR", time: "7:05 AM", fee: 50 },
    { id: 7, location: "THOPPUMPADY", time: "7:00 AM", fee: 55 },
    { id: 8, location: "HIGHCOURT", time: "7:20 AM", fee: 45 },
    { id: 9, location: "PALARIVATOM", time: "7:30 AM", fee: 40 },
    { id: 10, location: "KAKKANAD ALINCHUVADU", time: "7:25 AM", fee: 35 },
    { id: 11, location: "EDAPALLY TOLL", time: "7:35 AM", fee: 45 },
    { id: 12, location: "NJARAKKAL", time: "7:00 AM", fee: 60 },
    { id: 15, location: "TRICHUR", time: "7:00 AM", fee: 120 },
    { id: 16, location: "TRICHUR (OLLUR VIA)", time: "7:00 AM", fee: 120 },
    { id: 17, location: "MALAYATOOR", time: "6:50 AM", fee: 90 },
    { id: 18, location: "MANJALI", time: "7:10 AM", fee: 70 },
    { id: 19, location: "PARAVOOR", time: "7:25 AM", fee: 65 },
    { id: 20, location: "VARAPUZHA", time: "7:15 AM", fee: 55 },
    { id: 21, location: "MOOVATHUPUZHA", time: "6:40 AM", fee: 110 },
    { id: 22, location: "PERUMBAVOOR", time: "7:40 AM", fee: 85 },
    { id: 23, location: "VADUTHALA", time: "7:20 AM", fee: 50 },
    { id: 24, location: "TRICHUR", time: "7:05 AM", fee: 120 },
    { id: 25, location: "MOONNUPEEDIKA", time: "7:15 AM", fee: 100 },
    { id: 26, location: "KODUNGALLORE", time: "7:20 AM", fee: 95 },
    { id: 27, location: "KAKKANAD STAND", time: "7:10 AM", fee: 35 },
    { id: 28, location: "PARAVOOR", time: "7:20 AM", fee: 65 }
];

export const getRouteLabel = (route) => {
    if (!route) return "Not Selected";
    return `Bus ${route.id}: ${route.location} (${route.time})`;
};
