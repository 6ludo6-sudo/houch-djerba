const POINTS=[
 {
  "id": "patio",
  "nom": "Patio",
  "cap": 260.0,
  "start": 62,
  "vers": {
   "chambre1": {
    "angle": 5,
    "haut": 0
   },
   "salon": {
    "angle": -70,
    "haut": 2
   },
   "porte_bleue": {
    "angle": -70,
    "haut": -10
   }
  },
  "images": {
   "aujourdhui": "img/360_patio_aujourdhui.jpg",
   "hier": "img/360_patio_hier.jpg",
   "B": "img/360_patio_demain.jpg",
   "C": "img/360_C_patio_demain.jpg"
  }
 },
 {
  "id": "chambre1",
  "nom": "Chambre 1",
  "cap": 170.0,
  "start": -15,
  "vers": {
   "patio": {
    "angle": -69,
    "haut": 0
   }
  },
  "images": {
   "aujourdhui": "img/360_chambre1_aujourdhui.jpg",
   "B": "img/360_chambre1_demain.jpg"
  }
 },
 {
  "id": "salon",
  "nom": "Salon",
  "cap": 260.0,
  "start": 15,
  "vers": {
   "patio": {
    "angle": -115,
    "haut": 2
   },
   "porte_bleue": {
    "angle": -115,
    "haut": -10
   }
  },
  "images": {
   "aujourdhui": "img/360_salon_aujourdhui.jpg",
   "B": "img/360_salon_demain.jpg"
  }
 },
 {
  "id": "porte_bleue",
  "nom": "Porte bleue",
  "cap": 350.0,
  "start": -8,
  "vers": {
   "salon": {
    "angle": 4.5,
    "haut": 4
   },
   "patio": {
    "angle": 4.5,
    "haut": -9
   }
  },
  "images": {
   "aujourdhui": "img/360_porte_bleue_aujourdhui.jpg",
   "B": "img/360_porte_bleue_demain.jpg"
  }
 },
 {
  "id": "C_patio",
  "nom": "La grande table",
  "cap": 141.4,
  "start": 10,
  "vers": {
   "C_aile": {
    "angle": 107,
    "haut": 0
   }
  },
  "images": {
   "C": "img/360_C_patio_demain.jpg"
  }
 },
 {
  "id": "C_aile",
  "nom": "Sous les arcs",
  "cap": 80.0,
  "start": -50,
  "vers": {
   "C_bassin": {
    "angle": -147,
    "haut": 0
   },
   "C_patio": {
    "angle": -4,
    "haut": 0
   }
  },
  "images": {
   "C": "img/360_C_aile_demain.jpg"
  }
 },
 {
  "id": "C_bassin",
  "nom": "Le bassin",
  "cap": 350.0,
  "start": -35,
  "vers": {
   "C_aile": {
    "angle": -147,
    "haut": 0
   }
  },
  "images": {
   "C": "img/360_C_bassin_demain.jpg"
  }
 }
];
