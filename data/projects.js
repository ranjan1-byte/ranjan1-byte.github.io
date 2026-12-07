/**
 * Portfolio Project Data
 * ----------------------
 * To add a new project:
 * 1. Copy your selected image files (PNG/JPG) into the `assets/` folder.
 * 2. Add a new object to the `PORTFOLIO_PROJECTS` array below.
 * 3. Save this file and refresh `index.html`.
 */
window.PORTFOLIO_PROJECTS = [
  {
    id: "mathillo-mugu-nadi",
    title: "Mathillo Mugu Nadi Storage Hydropower Project",
    capacity: "100 MW",
    category: "hydropower",
    role: "Civil Engineering Consultant",
    organization: "Hydro-Consult Engineering Limited",
    period: "2026 – Present",
    summary:
      "Conducted hydrological analyses, flood frequency routing, reservoir simulations, watershed delineation, and area-capacity (hypsographic) curve computation. Designed dam, spillway, and headworks structures, and performed parametric dam height optimization evaluating power-to-cost ratios. Automated hydrological data processing and multi-scenario energy calculations using Python and Excel VBA.",
    tools: [
      "HEC-HMS",
      "HEC-RAS",
      "HEC-ResSim",
      "ArcGIS",
      "ArcMap",
      "Python",
      "Excel VBA"
    ],
    images: [
      {
        src: "assets/mathillo-mugu-watershed.png",
        alt: "Mathillo Mugu Nadi Dam Axis Watershed delineation map",
        caption:
          "Delineated dam-axis watershed showing drainage network and 40 m elevation contours."
      },
      {
        src: "assets/mathillo-mugu-humla-watershed.png",
        alt: "Humla Karnali regional watershed map at Station 215",
        caption:
          "Regional Humla Karnali watershed at Gauging Station 215 (Lalighat) with 40 m contours and meteorological stations."
      },
      {
        src: "assets/mathillo-mugu-hydrograph.png",
        alt: "Daily inflow, turbine flow, and spill hydrograph",
        caption:
          "Daily inflow, turbined flow, environmental release, and spill hydrograph (design discharge 20 m³/s)."
      }
    ]
  },
  {
    id: "budhi-gandaki-hep",
    title: "Budhi Gandaki Hydroelectric Project",
    capacity: "341 MW",
    category: "hydropower",
    role: "Civil Engineering Consultant",
    organization: "Hydro-Consult Engineering Limited",
    period: "2026 – Present",
    summary:
      "Performed hydrological analyses, flood frequency routing, and reservoir simulations. Wrote custom Python scripts and Excel VBA macros for hydrological data processing and multi-scenario power and energy calculations, and estimated Bailey Bridge quantities and technical specifications.",
    tools: ["HEC-HMS", "HEC-RAS", "HEC-ResSim", "Python", "Excel VBA", "AutoCAD"],
    images: [
      {
        src: "assets/budhi-gandaki-hep-annual-performance.png",
        alt: "Budhi Gandaki HEP annual reservoir water level, spillage, turbine flow, and energy simulation",
        caption:
          "Annual PROR/peaking simulation showing reservoir water level, spillage, main vs. turbine flow, and daily total energy (MWh)."
      }
    ]
  },
  {
    id: "budhi-gandaki-ka-kha",
    title: "Budhi Gandaki Hydropower Projects 'Ka' & 'Kha'",
    capacity: "103.4 MW & 256 MW",
    category: "hydropower",
    role: "Civil Engineering Consultant",
    organization: "Hydro-Consult Engineering Limited",
    period: "2026 – Present",
    summary:
      "Conducted hydrological analyses, flood frequency routing, reservoir simulations, and technical due diligence covering hydrology, hydraulics, cost estimation, and financial feasibility.",
    tools: ["HEC-HMS", "HEC-RAS", "HEC-ResSim", "ArcGIS", "Cost Estimation", "Due Diligence"],
    images: [
      {
        src: "assets/budhi-gandaki-ka-kha-catchment.png",
        alt: "Catchment area and intake/powerhouse location map for Budhi Gandaki Ka and Kha",
        caption:
          "Catchment delineation for Budhi Gandaki 'Ka' and 'Kha' within the Arughat (Station 445) basin with intake and powerhouse locations."
      },
      {
        src: "assets/budhi-gandaki-ka-kha-elevation.png",
        alt: "Elevation band and hydrological station map for Budhi Gandaki Ka and Kha",
        caption:
          "Hypsometric elevation zones (<3,000 m, 3,000–5,000 m, >5,000 m) and surrounding DHM hydrological stations."
      },
      {
        src: "assets/budhi-gandaki-ka-birendra-tal.png",
        alt: "Birendra Tal glacial lake location within Catchment Area Ka",
        caption:
          "Spatial location of Birendra Tal within Catchment Area 'Ka' assessed during catchment hydrology and hazard review."
      }
    ]
  },
  {
    id: "phasku-khola",
    title: "Phasku & Upper Phasku Hydropower Projects",
    capacity: "Feasibility Study",
    category: "hydropower",
    role: "Director",
    organization: "Apsis Engineering Consultant",
    period: "Jul 2026 – Present",
    summary:
      "Directed hydrological modeling, flow availability assessments, flood estimation, and sediment characterization for feasibility studies. Prepared hydraulic layouts, structural component sizing, and digital modeling using AutoCAD and GIS tools.",
    tools: ["AutoCAD", "GIS", "Hydrological Modeling", "Sediment Analysis"],
    images: [
      {
        src: "assets/phasku-isohyetal-map.png",
        alt: "Isohyetal map of the Phasku project watershed",
        caption:
          "Isohyetal precipitation map for the project watershed (mean areal precipitation: 1,908.1 mm)."
      },
      {
        src: "assets/phasku-sediment-concentration.png",
        alt: "Suspended sediment concentration during Monsoon 2083",
        caption:
          "Suspended sediment concentration across Monsoon 2083 compared against the 3,500 PPM design threshold (peak: 3,273 PPM)."
      },
      {
        src: "assets/phasku-sediment-mineralogy.png",
        alt: "Mineralogical composition across monsoon months",
        caption:
          "Mineralogical composition across monsoon months, with abrasive minerals (Mohs ≥ 5) totaling ~52%."
      }
    ]
  },
  {
    id: "python-engineering-automation",
    title: "Python Hydrological & Energy Simulation Automation",
    capacity: "Python + Matplotlib",
    category: "python",
    role: "Civil Engineering Consultant",
    organization: "Hydro-Consult Engineering Limited",
    period: "2026 – Present",
    summary:
      "Developed custom Python scripts to automate hydrological data processing, storage reservoir dispatch modeling, discharge sweep optimization, and multi-scenario power and energy calculations for the Budhi Gandaki Hydroelectric Project (341 MW) and Mathillo Mugu Nadi Storage Hydropower Project (100 MW), generating automated diagnostic plots and Excel/report deliverables.",
    tools: [
      "Python",
      "Pandas",
      "NumPy",
      "Matplotlib",
      "Excel VBA",
      "Reservoir Simulation"
    ],
    images: [
      {
        src: "assets/python-power-duration-simulation.png",
        alt: "Python-generated daily operating hours and power-duration curve",
        caption:
          "Automated Python simulation output showing daily peaking operating hours and the resulting power-duration exceedance curve (Mathillo Mugu Nadi, 100 MW)."
      },
      {
        src: "assets/python-premonsoon-simulation.png",
        alt: "Python-generated pre-monsoon transition simulation across water level, spillage, and energy",
        caption:
          "Python-generated pre-monsoon transition analysis tracking water level, spillage, turbine flow, and daily energy generation (Budhi Gandaki HEP, 341 MW)."
      }
    ]
  },
  {
    id: "tila-2",
    title: "Tila-2 Hydropower Project",
    capacity: "420 MW",
    category: "hydropower",
    role: "Civil Engineering Consultant",
    organization: "Hydro-Consult Engineering Limited",
    period: "2026 – Present",
    summary:
      "Prepared detailed Bills of Quantities (BoQ), rate analyses, and structural quantity take-offs for major civil and project infrastructure components.",
    tools: ["Quantity Take-Off", "BoQ", "Rate Analysis", "AutoCAD"],
    images: []
  },
  {
    id: "bagmati-lews-evaluation",
    title: "Community-Centric Early Warning System (LEWS) Evaluation",
    capacity: "Hydro-Meteorological & GIS Audit",
    category: "hydrology-gis",
    role: "Freelance Hydro-Meteorological and GIS Analyst",
    organization: "Supporting Lifeline Enterprises Pvt. Ltd. (Practical Action Nepal)",
    period: "Mar 2025 – May 2025",
    summary:
      "Reviewed rainfall records across five DHM gauges, identifying a high-altitude monitoring gap above 2,625 m leaving 56.5% of the target catchment unmonitored. Verified multi-criteria landslide susceptibility against 77 post-2021 baseline records across Helambu and Panchpokhari-Thangpal, evaluated empirical rainfall thresholds (Dahal & Hasegawa, 2008) on 2021–2024 hourly series, and prepared spatial audit maps for OECD/DAC evaluation and LEOC planning.",
    tools: ["ArcGIS", "QGIS", "Hydro-Meteorology", "Rainfall Threshold Analysis"],
    images: []
  },
  {
    id: "super-lower-bagmati",
    title: "Super Lower Bagmati Hydropower Project",
    capacity: "41.86 MW",
    category: "hydropower",
    role: "Civil Engineering Consultant & Intern",
    organization: "Jade Consult",
    period: "Apr 2025 – Feb 2026",
    summary:
      "Upgraded the hydraulic design of a hybrid weir to address crest length constraints and designed the downstream stilling basin. Prepared comparative BoQs and cost estimates between original and revised weir designs, and assisted in 3D BIM modeling in Autodesk Revit and reinforcement drawings for surge shaft, intake, and gravel trap structures.",
    tools: ["Hydraulic Design", "Autodesk Revit", "AutoCAD", "BoQ & Cost Estimation"],
    images: []
  },
  {
    id: "gurja-deumai-hydrology",
    title: "Gurja Khola & Deumai Storage Hydropower Projects",
    capacity: "7.65 MW & 60 MW",
    category: "hydrology-gis",
    role: "Civil Engineering Consultant",
    organization: "Jade Consult",
    period: "Jul 2025 – Feb 2026",
    summary:
      "Conducted hydrological analyses using empirical and regionalization approaches for both schemes, and authored the Gurja Khola inception report using GIS tools and RMC-BestFit.",
    tools: ["GIS", "RMC-BestFit", "Regionalization Hydrology"],
    images: []
  },
  {
    id: "jade-consult-dpr-monitoring",
    title: "Super Tamor, Balephi Khola, Khimti-II, Pikhuwa & Upper Irkhuwa",
    capacity: "14.5 MW – 166 MW",
    category: "hydropower",
    role: "Civil Engineering Consultant & Intern",
    organization: "Jade Consult",
    period: "Apr 2025 – Feb 2026",
    summary:
      "Performed 1D sediment transport modeling in HEC-RAS for the Super Tamor (166 MW) DPR; prepared structural quantity estimates and underground tunnel BoQs for Balephi Khola (40 MW); completed rate analyses for Pikhuwa Khola (6.74 MW); and served on the Technical Bank Consultant team verifying IPCs and construction progress at Khimti-II (48.48 MW) and Upper Irkhuwa Khola (14.5 MW).",
    tools: ["HEC-RAS", "Sediment Modeling", "BoQ", "IPC Verification"],
    images: []
  },
  {
    id: "langtang-khola-thesis",
    title: "Pre-Feasibility Study of Langtang Khola Hydropower Project",
    capacity: "20 MW (B.E. Thesis)",
    category: "hydropower",
    role: "Undergraduate Researcher",
    organization: "Khwopa Engineering College",
    period: "2024",
    summary:
      "Bachelor in Civil Engineering thesis examining pre-feasibility hydrology, layout planning, and hydraulic design for a 20 MW run-of-river scheme, alongside a minor project on Truss Foundation design.",
    tools: ["Hydropower Planning", "Hydrology", "Structural Design"],
    images: []
  }
];
