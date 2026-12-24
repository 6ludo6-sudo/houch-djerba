const POINTS=[
 {
  "id": "patio",
  "nom": "Patio",
  "cap": 260.0,
  "start": 62,
  "images": {
   "aujourdhui": "img/360_patio_aujourdhui.jpg",
   "demain": "img/360_patio_demain.jpg",
   "hier": "img/360_patio_hier.jpg"
  },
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
  }
 },
 {
  "id": "chambre1",
  "nom": "Chambre 1",
  "cap": 170.0,
  "start": -15,
  "images": {
   "aujourdhui": "img/360_chambre1_aujourdhui.jpg",
   "demain": "img/360_chambre1_demain.jpg"
  },
  "vers": {
   "patio": {
    "angle": -69,
    "haut": 0
   }
  }
 },
 {
  "id": "salon",
  "nom": "Salon",
  "cap": 260.0,
  "start": 15,
  "images": {
   "aujourdhui": "img/360_salon_aujourdhui.jpg",
   "demain": "img/360_salon_demain.jpg"
  },
  "vers": {
   "patio": {
    "angle": -115,
    "haut": 2
   },
   "porte_bleue": {
    "angle": -115,
    "haut": -10
   }
  }
 },
 {
  "id": "porte_bleue",
  "nom": "Porte bleue",
  "cap": 350.0,
  "start": -8,
  "images": {
   "aujourdhui": "img/360_porte_bleue_aujourdhui.jpg",
   "demain": "img/360_porte_bleue_demain.jpg"
  },
  "vers": {
   "salon": {
    "angle": 4.5,
    "haut": 4
   },
   "patio": {
    "angle": 4.5,
    "haut": -9
   }
  }
 },
 {
  "id": "C_patio",
  "nom": "Projet C, la grande table",
  "cap": 141.4,
  "start": 10,
  "images": {
   "demain": "img/360_C_patio_demain.jpg"
  },
  "vers": {
   "C_aile": {
    "angle": 107,
    "haut": 0
   }
  },
  "note": "Projet C, « La ghorfa et les trois voûtes » : une aile à construire."
 },
 {
  "id": "C_aile",
  "nom": "Projet C, sous les arcs",
  "cap": 80.0,
  "start": -50,
  "images": {
   "demain": "img/360_C_aile_demain.jpg"
  },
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
  "note": "Projet C, « La ghorfa et les trois voûtes » : une aile à construire."
 },
 {
  "id": "C_bassin",
  "nom": "Projet C, la jabia",
  "cap": 350.0,
  "start": -35,
  "images": {
   "demain": "img/360_C_bassin_demain.jpg"
  },
  "vers": {
   "C_aile": {
    "angle": -147,
    "haut": 0
   }
  },
  "note": "Projet C, « La ghorfa et les trois voûtes » : une aile à construire."
 }
];
