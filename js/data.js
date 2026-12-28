// Skill taxonomy: category -> "Skill|alias|alias"
const SKILLS = {
  Programming: ["Python","Java","JavaScript|js","TypeScript","C++|cpp","C#","Go|golang","PHP","Kotlin","Swift","R|r programming","SQL","HTML|html5","CSS|css3","Dart"],
  "AI & Data": ["Machine Learning|ml","Deep Learning","NLP|natural language processing","Computer Vision","TensorFlow","PyTorch","Scikit-learn|sklearn|scikit learn","Pandas","NumPy","Statistics","Data Analysis|data analytics","Data Visualization","Tableau","Power BI|powerbi","Excel","LLM|large language models","Spark|pyspark"],
  "Web & Mobile": ["React|react.js|reactjs","Angular","Vue|vue.js","Node.js|nodejs|node js","Express|express.js","Django","Flask","Spring Boot","REST API|rest apis|restful","GraphQL","Flutter","Android","iOS","Bootstrap","Tailwind"],
  "Cloud & DevOps": ["AWS|amazon web services","Azure","GCP|google cloud","Docker","Kubernetes|k8s","Jenkins","CI/CD","Terraform","Linux","Git|github|gitlab","MongoDB","MySQL","PostgreSQL|postgres","Redis"],
  "Design & Business": ["Figma","UI/UX|ui ux|user experience","Photoshop","SEO","Digital Marketing","Content Writing","Agile|scrum","Project Management","Cybersecurity|cyber security","Networking","Testing|software testing|qa","Selenium"],
  "Soft Skills": ["Communication","Leadership","Teamwork|team player","Problem Solving","Time Management","Critical Thinking"]
};

// [title, category, level, required skills, description]
const JOBS = [
 ["Data Scientist","AI & Data","Mid","Python,Machine Learning,Statistics,SQL,Pandas,Scikit-learn,Data Visualization","Build predictive models and turn data into decisions."],
 ["ML Engineer","AI & Data","Mid","Python,Machine Learning,TensorFlow,PyTorch,Docker,AWS,Git","Train, deploy and monitor machine learning systems."],
 ["NLP Engineer","AI & Data","Mid","Python,NLP,Deep Learning,PyTorch,LLM,Git","Build language understanding and text generation products."],
 ["Data Analyst","AI & Data","Entry","SQL,Excel,Data Analysis,Power BI,Tableau,Python,Communication","Analyse data and build dashboards for teams."],
 ["Data Engineer","AI & Data","Mid","Python,SQL,Spark,AWS,PostgreSQL,Docker","Design pipelines that move and clean data."],
 ["Computer Vision Engineer","AI & Data","Mid","Python,Computer Vision,Deep Learning,PyTorch,C++","Teach machines to understand images and video."],
 ["Frontend Developer","Web","Entry","HTML,CSS,JavaScript,React,Git,UI/UX","Create fast, beautiful, accessible interfaces."],
 ["Backend Developer","Web","Mid","Node.js,Express,REST API,MongoDB,SQL,Git","Build APIs and server side logic."],
 ["Full Stack Developer","Web","Mid","JavaScript,React,Node.js,MongoDB,REST API,HTML,CSS,Git","Own features from database to browser."],
 ["Python Developer","Web","Entry","Python,Django,Flask,REST API,SQL,Git","Develop web apps and automation in Python."],
 ["Java Developer","Web","Mid","Java,Spring Boot,MySQL,REST API,Git","Build enterprise services."],
 ["Mobile App Developer","Mobile","Entry","Flutter,Dart,Android,iOS,REST API,Git","Ship apps to Android and iOS."],
 ["DevOps Engineer","Cloud","Mid","Linux,Docker,Kubernetes,Jenkins,CI/CD,AWS,Terraform","Automate builds, releases and infrastructure."],
 ["Cloud Engineer","Cloud","Mid","AWS,Azure,Terraform,Linux,Networking,Docker","Design and run cloud infrastructure."],
 ["Cybersecurity Analyst","Security","Entry","Cybersecurity,Networking,Linux,Python,Problem Solving","Detect, investigate and prevent threats."],
 ["QA Engineer","Quality","Entry","Testing,Selenium,Java,SQL,Agile","Keep releases reliable with manual and automated tests."],
 ["UI/UX Designer","Design","Entry","Figma,UI/UX,Photoshop,HTML,CSS,Communication","Research users and design delightful experiences."],
 ["Digital Marketer","Business","Entry","SEO,Digital Marketing,Content Writing,Excel,Communication","Grow audiences and measure campaigns."],
 ["Project Manager","Business","Senior","Project Management,Agile,Leadership,Communication,Time Management","Lead teams to deliver on time."]
].map(([title,cat,level,skills,desc])=>({title,cat,level,skills:skills.split(","),desc}));

const SAMPLES = [
`Priya Sharma
priya.sharma@example.com | +91 98765 43210 | github.com/priya-example | linkedin.com/in/priya-example
SUMMARY
Data scientist with 2 years of experience in machine learning and NLP.
SKILLS
Python, SQL, Pandas, NumPy, Scikit-learn, TensorFlow, NLP, Statistics, Tableau, Git, Communication
EXPERIENCE
Data Scientist, Demo Analytics, 2024 - 2026
- Developed a churn model that improved retention by 18%.
- Automated 12 weekly reports with Python, saving 10 hours.
- Led a team of 3 to deploy a text classifier on AWS with Docker.
PROJECTS
Sentiment analysis of 50000 product reviews using deep learning.
EDUCATION
B.Tech Computer Science, 2024`,
`Arjun Kumar
arjun.k@example.com | 9000012345 | github.com/arjun-example
OBJECTIVE
Fresher looking for a frontend or full stack role.
SKILLS
HTML, CSS, JavaScript, React, Node.js, MongoDB, Bootstrap, Git, Figma, Teamwork
PROJECTS
- Built an e-commerce site with React and a REST API used by 200 students.
- Designed a portfolio and improved load time by 40%.
EDUCATION
BCA, 2026`];
