// EDIT THIS FILE ONLY. One line per intern. Photos go in the "images" folder.
// Interns from the same venue are hung side by side automatically.
// The room grows or shrinks to fit the number of interns.
window.GALLERY = {
  title: "CCS Internship Gallery",
  subtitle: "Step inside and look around. Every frame opens an intern's blog.",
  wallText: ["CCS Interns", "College of Computer Studies", "BSIT Interns", "The Lewis College"],
  interns: [
     { name: "Angela Joven", venue: "Sangguniang Panlalawigan", photo: "images/joven.png", blog: "https://angelajoven4.wixsite.com/internship-diaries/post/hello-world-hello-industry" },
     { name: "Aliah Nicole Bargola", venue: "Sangguniang Panlalawigan", photo: "images/bargola.png", blog: "https://aliahnicolebargola0.wixsite.com/ojt-blog-template-1" },
     { name: "Yssaliah Saule", venue: "Sangguniang Panlalawigan", photo: "images/saule.png", blog: "https://yssaliahsaule.wixsite.com/my-site-2" },
     { name: "Josef Jurendel Castro", venue: "TLC - Computer Laboratory", photo: "images/castro.png", blog: "https://blogblog-plum.vercel.app/" },
     { name: "Rheed Pura", venue: "TLC - Computer Laboratory", photo: "images/pura.png", blog: "https://ojt-weekly-report.vercel.app/" },
     { name: "Ameer Andrei Arevalo", venue: "Gubat RHU", photo: "images/arevalo.png", blog: "https://the-health-it-chronicles.vercel.app/" },
     { name: "Ayumi Karelle Diza", venue: "LGU Sorsogon City", photo: "images/diza.png", blog: "https://beyond-the-screen-journal.vercel.app" },
     { name: "Mary Cris Polinag", venue: "LGU Sorsogon City", photo: "images/polinag.png", blog: "http://6b0ec9cd7319f.site123.me" },
     { name: "Kenneth James Aninipot", venue: "DepEd Sorsogon Province", photo: "images/aninipot.png", blog: "https://ojt-blog-one.vercel.app/" },
     { name: "Mark John Rivas", venue: "DepEd Sorsogon Province", photo: "images/rivas.png", blog: "https://sites.google.com/view/rivas-weekly-blog/home" },
     { name: "Aaron Teston", venue: "DepEd Sorsogon Province", photo: "images/teston.png", blog: "https://ojtwebsiteteston.vercel.app/" },
     { name: "Jethruel Aguilar", venue: "SAFADECO", photo: "images/aguilar.png", blog: "https://aguilar-ojt-blog.vercel.app/" },
     { name: "Jake Estera", venue: "SAFADECO", photo: "images/estera.png", blog: "https://estera-ojt-blog.vercel.app/" },
     { name: "John Mark Farenas", venue: "SAFADECO", photo: "images/farenas.png", blog: "https://ojt-blog-farenas.vercel.app" },
     { name: "Ralph Adrian Marabillo", venue: "SAFADECO", photo: "images/marabillo.png", blog: "https://ojt-journal-488.netlify.app/ " },
     { name: "Kimberly Enalpe", venue: "TLC ID Office", photo: "images/enalpe.png", blog: "https://kimberlyenalpe.wixsite.com/ojt-journey-at-id-as/blog" },
     { name: "Hannah Mae Janoras", venue: "TLC ID Office", photo: "images/janoras.png", blog: "https://hannahmaejanoras.wixsite.com/my-ojt-journey" },
     { name: "Maria Carmen Hawac", venue: "TLC HR Office", photo: "images/hawac.png", blog: "https://hawacojt.blogspot.com/" },
     { name: "Rongie Murallos", venue: "Company name", photo: "images/murallos.png", blog: "https://rongie-ojt-blog.vercel.app/" },
     //{ name: "name", venue: "Company", photo: "images/delacruz.png", blog: "https" },
    
  ]
  
};

// SAMPLE FRAMES: used only while the list above is empty. Safe to delete later.
if (!GALLERY.interns.length) {
  for (let i = 1; i <= 36; i++) GALLERY.interns.push({
    name: "Sample Intern " + i, venue: "Venue " + "ABCDEF"[(i - 1) % 6], photo: "", blog: ""
  });
}
