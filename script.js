// Initialize PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

class ATSTrackerPro {
    constructor() {
        this.uploadedFiles = [];
        this.results = [];
        this.isProcessing = false;
        this.uploadedFile = null; // for single resume
        this.scoreCheckerResults = [];
        this.isScoreCheckerProcessing = false;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.createParticles();
        this.hideLoadingOverlay();
        this.initTheme();
    }

    hideLoadingOverlay() {
        setTimeout(() => {
            const overlay = document.getElementById('loadingOverlay');
            overlay.classList.add('hidden');
            setTimeout(() => {
                overlay.style.display = 'none';
            }, 500);
        }, 2000);
    }

    initTheme() {
        const themeToggleBtn = document.getElementById('themeToggleBtn');
        const currentTheme = localStorage.getItem('theme') || 'dark';
        document.body.setAttribute('data-theme', currentTheme);
        themeToggleBtn.textContent = currentTheme === 'dark' ? '🌙' : '☀️';
    }

    createParticles() {
        const container = document.getElementById('particles');
        const particleCount = 50;

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            
            // Random position
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';
            
            // Random animation delay
            particle.style.animationDelay = Math.random() * 6 + 's';
            particle.style.animationDuration = (Math.random() * 3 + 3) + 's';
            
            container.appendChild(particle);
        }
    }

    setupEventListeners() {
        const fileUploadArea = document.getElementById('fileUploadArea');
        const fileInput = document.getElementById('fileInput');
        const processBtn = document.getElementById('processBtn');
        const clearBtn = document.getElementById('clearBtn');
        const sortSelect = document.getElementById('sortSelect');
        const exportBtn = document.getElementById('exportBtn');
        const jobTitle = document.getElementById('jobTitle');
        const jobDescription = document.getElementById('jobDescription');

        // File upload events
        fileUploadArea.addEventListener('click', () => fileInput.click());
        fileUploadArea.addEventListener('dragover', this.handleDragOver.bind(this));
        fileUploadArea.addEventListener('dragleave', this.handleDragLeave.bind(this));
        fileUploadArea.addEventListener('drop', this.handleDrop.bind(this));
        fileInput.addEventListener('change', this.handleFileSelect.bind(this));

        // Button events
        processBtn.addEventListener('click', this.processResumes.bind(this));
        clearBtn.addEventListener('click', this.clearAll.bind(this));
        sortSelect.addEventListener('change', this.sortResults.bind(this));
        exportBtn.addEventListener('click', this.exportResults.bind(this));

        // Input validation
        jobTitle.addEventListener('input', this.updateProcessButton.bind(this));
        jobDescription.addEventListener('input', this.updateProcessButton.bind(this));

        // Score Checker events
        const scoreCheckerFileUploadArea = document.getElementById('scoreCheckerFileUploadArea');
        const scoreCheckerFileInput = document.getElementById('scoreCheckerFileInput');
        const scoreCheckerProcessBtn = document.getElementById('scoreCheckerProcessBtn');
        const scoreCheckerClearBtn = document.getElementById('scoreCheckerClearBtn');
        const scoreCheckerJD = document.getElementById('scoreCheckerJD');

        scoreCheckerFileUploadArea.addEventListener('click', () => scoreCheckerFileInput.click());
        scoreCheckerFileUploadArea.addEventListener('dragover', this.handleDragOver.bind(this));
        scoreCheckerFileUploadArea.addEventListener('dragleave', this.handleDragLeave.bind(this));
        scoreCheckerFileUploadArea.addEventListener('drop', this.handleScoreCheckerDrop.bind(this));
        scoreCheckerFileInput.addEventListener('change', this.handleScoreCheckerFileSelect.bind(this));

        scoreCheckerProcessBtn.addEventListener('click', this.processScoreCheckerResume.bind(this));
        scoreCheckerClearBtn.addEventListener('click', this.clearScoreChecker.bind(this));
        scoreCheckerJD.addEventListener('input', this.updateScoreCheckerProcessButton.bind(this));

        const scoreCheckerExportBtn = document.getElementById('scoreCheckerExportBtn');
        scoreCheckerExportBtn.addEventListener('click', this.exportScoreCheckerResults.bind(this));

        // Navbar navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                // Remove active class from all links
                document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
                // Add active to clicked
                link.classList.add('active');
                // Clear data in both sections on nav change
                this.clearAll();
                this.clearScoreChecker();
                // Hide all sections
                document.getElementById('dashboard').style.display = 'none';
                document.getElementById('ats-tracker').style.display = 'none';
                document.getElementById('score-checker').style.display = 'none';
                // Show target section
                const target = link.getAttribute('data-target');
                document.getElementById(target).style.display = 'block';
                // Scroll to section
                document.getElementById(target).scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        });

        // Dashboard buttons
        const startBulkAnalysisBtn = document.getElementById('startBulkAnalysisBtn');
        const checkSingleResumeBtn = document.getElementById('checkSingleResumeBtn');

        startBulkAnalysisBtn.addEventListener('click', () => {
            // Hide all sections
            document.getElementById('dashboard').style.display = 'none';
            document.getElementById('ats-tracker').style.display = 'none';
            document.getElementById('score-checker').style.display = 'none';
            // Show ats-tracker
            document.getElementById('ats-tracker').style.display = 'block';
            // Update navbar
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            document.querySelector('[data-target="ats-tracker"]').classList.add('active');
            // Scroll to section
            document.getElementById('ats-tracker').scrollIntoView({ behavior: 'smooth', block: 'start' });
        });

        checkSingleResumeBtn.addEventListener('click', () => {
            // Hide all sections
            document.getElementById('dashboard').style.display = 'none';
            document.getElementById('ats-tracker').style.display = 'none';
            document.getElementById('score-checker').style.display = 'none';
            // Show score-checker
            document.getElementById('score-checker').style.display = 'block';
            // Update navbar
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            document.querySelector('[data-target="score-checker"]').classList.add('active');
            // Scroll to section
            document.getElementById('score-checker').scrollIntoView({ behavior: 'smooth', block: 'start' });
        });

        // Theme toggle
        const themeToggleBtn = document.getElementById('themeToggleBtn');
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = document.body.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.body.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            themeToggleBtn.textContent = newTheme === 'dark' ? '🌙' : '☀️';
        });
    }

    handleDragOver(e) {
        e.preventDefault();
        e.currentTarget.classList.add('dragover');
    }

    handleDragLeave(e) {
        e.currentTarget.classList.remove('dragover');
    }

    handleDrop(e) {
        e.preventDefault();
        e.currentTarget.classList.remove('dragover');
        const files = Array.from(e.dataTransfer.files).filter(file => file.type === 'application/pdf');
        this.addFiles(files);
    }

    handleScoreCheckerDrop(e) {
        e.preventDefault();
        e.currentTarget.classList.remove('dragover');
        const files = Array.from(e.dataTransfer.files).filter(file => file.type === 'application/pdf');
        if (files.length > 0) {
            this.addScoreCheckerFile(files[0]);
        }
    }

    handleFileSelect(e) {
        const files = Array.from(e.target.files);
        this.addFiles(files);
    }

    handleScoreCheckerFileSelect(e) {
        const files = Array.from(e.target.files);
        if (files.length > 0) {
            this.addScoreCheckerFile(files[0]);
        }
    }

    addFiles(files) {
        if (this.uploadedFiles.length + files.length > 50) {
            this.showMessage('Maximum 50 files allowed', 'error');
            return;
        }

        files.forEach(file => {
            if (file.type === 'application/pdf') {
                const fileObj = {
                    id: Date.now() + Math.random(),
                    file: file,
                    name: file.name,
                    size: this.formatFileSize(file.size)
                };
                this.uploadedFiles.push(fileObj);
            }
        });

        this.updateFilesList();
        this.updateProcessButton();
    }

    addScoreCheckerFile(file) {
        this.uploadedFile = {
            id: Date.now() + Math.random(),
            file: file,
            name: file.name,
            size: this.formatFileSize(file.size)
        };

        this.updateScoreCheckerFilesList();
        this.updateScoreCheckerProcessButton();
    }

    updateScoreCheckerFilesList() {
        const container = document.getElementById('scoreCheckerUploadedFiles');
        container.innerHTML = '';

        if (this.uploadedFile) {
            const fileObj = this.uploadedFile;
            const fileItem = document.createElement('div');
            fileItem.className = 'file-item';
            fileItem.innerHTML = `
                <div class="file-info">
                    <div class="file-icon">📄</div>
                    <div class="file-details">
                        <h4>${fileObj.name}</h4>
                        <p>${fileObj.size}</p>
                    </div>
                </div>
                <button class="remove-file" onclick="tracker.removeScoreCheckerFile('${fileObj.id}')">✕</button>
            `;
            container.appendChild(fileItem);
        }
    }

    removeScoreCheckerFile(fileId) {
        if (this.uploadedFile && this.uploadedFile.id === fileId) {
            this.uploadedFile = null;
            this.updateScoreCheckerFilesList();
            this.updateScoreCheckerProcessButton();
        }
    }

    removeFile(fileId) {
        this.uploadedFiles = this.uploadedFiles.filter(f => f.id !== fileId);
        this.updateFilesList();
        this.updateProcessButton();
    }

    updateFilesList() {
        const container = document.getElementById('uploadedFiles');
        container.innerHTML = '';

        this.uploadedFiles.forEach(fileObj => {
            const fileItem = document.createElement('div');
            fileItem.className = 'file-item';
            fileItem.innerHTML = `
                <div class="file-info">
                    <div class="file-icon">📄</div>
                    <div class="file-details">
                        <h4>${fileObj.name}</h4>
                        <p>${fileObj.size}</p>
                    </div>
                </div>
                <button class="remove-file" onclick="tracker.removeFile('${fileObj.id}')">✕</button>
            `;
            container.appendChild(fileItem);
        });
    }

    updateProcessButton() {
        const processBtn = document.getElementById('processBtn');
        const jobTitle = document.getElementById('jobTitle').value.trim();
        const jobDescription = document.getElementById('jobDescription').value.trim();

        processBtn.disabled = this.uploadedFiles.length === 0 || !jobTitle || !jobDescription || this.isProcessing;
    }

    updateScoreCheckerProcessButton() {
        const processBtn = document.getElementById('scoreCheckerProcessBtn');
        const jd = document.getElementById('scoreCheckerJD').value.trim();

        processBtn.disabled = !this.uploadedFile || !jd || this.isScoreCheckerProcessing;
    }

    async processResumes() {
        if (this.isProcessing) return;
        
        this.isProcessing = true;
        this.updateProcessButton();
        
        const jobTitle = document.getElementById('jobTitle').value.trim();
        const jobDescription = document.getElementById('jobDescription').value.trim();
        
        if (!jobTitle || !jobDescription) {
            this.showMessage('Please enter job title and description', 'error');
            this.isProcessing = false;
            this.updateProcessButton();
            return;
        }

        this.showProgress();
        this.results = [];

        try {
            for (let i = 0; i < this.uploadedFiles.length; i++) {
                const fileObj = this.uploadedFiles[i];
                this.updateProgress(i, this.uploadedFiles.length, `Analyzing ${fileObj.name}...`);
                
                try {
                    const text = await this.extractTextFromPDF(fileObj.file);
                    const analysis = this.analyzeResume(text, jobDescription, jobTitle);
                    
                    this.results.push({
                        fileName: fileObj.name,
                        text: text,
                        ...analysis
                    });
                } catch (error) {
                    console.error(`Error processing ${fileObj.name}:`, error);
                    this.results.push({
                        fileName: fileObj.name,
                        text: '',
                        score: 0,
                        isMatch: false,
                        matchedKeywords: [],
                        unmatchedKeywords: [],
                        partialMatches: [],
                        error: 'Failed to process PDF'
                    });
                }
            }
            
            this.updateProgress(this.uploadedFiles.length, this.uploadedFiles.length, 'Analysis complete!');
            setTimeout(() => {
                this.hideProgress();
                this.displayResults();
            }, 1000);
            
        } catch (error) {
            console.error('Processing error:', error);
            this.showMessage('Error processing resumes', 'error');
            this.hideProgress();
        }

        this.isProcessing = false;
        this.updateProcessButton();
    }

    async processScoreCheckerResume() {
        if (this.isScoreCheckerProcessing || !this.uploadedFile) return;

        this.isScoreCheckerProcessing = true;
        this.updateScoreCheckerProcessButton();

        const jd = document.getElementById('scoreCheckerJD').value.trim();

        if (!jd) {
            this.showMessage('Please enter job description', 'error');
            this.isScoreCheckerProcessing = false;
            this.updateScoreCheckerProcessButton();
            return;
        }

        this.showScoreCheckerProgress();
        this.scoreCheckerResults = [];

        try {
            this.updateScoreCheckerProgress(0, 1, `Analyzing ${this.uploadedFile.name}...`);

            const text = await this.extractTextFromPDF(this.uploadedFile.file);
            const analysis = this.analyzeResume(text, jd, ''); // No job title for single

            this.scoreCheckerResults.push({
                fileName: this.uploadedFile.name,
                text: text,
                ...analysis
            });

            this.updateScoreCheckerProgress(1, 1, 'Analysis complete!');
            setTimeout(() => {
                this.hideScoreCheckerProgress();
                this.displayScoreCheckerResults();
            }, 1000);

        } catch (error) {
            console.error(`Error processing ${this.uploadedFile.name}:`, error);
            this.scoreCheckerResults.push({
                fileName: this.uploadedFile.name,
                text: '',
                score: 0,
                isMatch: false,
                matchedKeywords: [],
                unmatchedKeywords: [],
                error: 'Failed to process PDF'
            });
            this.hideScoreCheckerProgress();
            this.displayScoreCheckerResults();
        }

        this.isScoreCheckerProcessing = false;
        this.updateScoreCheckerProcessButton();
    }

    async extractTextFromPDF(file) {
        return new Promise((resolve, reject) => {
            const fileReader = new FileReader();
            
            fileReader.onload = async function() {
                try {
                    const typedArray = new Uint8Array(this.result);
                    const pdf = await pdfjsLib.getDocument({ data: typedArray }).promise;
                    let fullText = '';
                    
                    for (let i = 1; i <= pdf.numPages; i++) {
                        const page = await pdf.getPage(i);
                        const textContent = await page.getTextContent();
                        const pageText = textContent.items.map(item => item.str).join(' ');
                        fullText += pageText + ' ';
                    }
                    
                    resolve(fullText.trim());
                } catch (error) {
                    reject(error);
                }
            };
            
            fileReader.onerror = () => reject(new Error('File reading failed'));
            fileReader.readAsArrayBuffer(file);
        });
    }

    analyzeResume(resumeText, jobDescription, jobTitle) {
        // Extract keywords from job description
        const jobKeywords = this.extractKeywords(jobDescription + ' ' + jobTitle);
        
        // Clean and normalize resume text
        const normalizedResume = resumeText.toLowerCase();
        const normalizedJob = jobDescription.toLowerCase();
        
        const matchedKeywords = [];
        const unmatchedKeywords = [];
        
        // Check each job keyword against resume
        jobKeywords.forEach(keyword => {
            const keywordLower = keyword.toLowerCase();
            
            if (normalizedResume.includes(keywordLower)) {
                matchedKeywords.push(keyword);
            } else {
                // Check for partial matches
                const partialMatch = this.findPartialMatch(keywordLower, normalizedResume);
                if (partialMatch) {
                    matchedKeywords.push(keyword); // Add to matched keywords
                } else {
                    unmatchedKeywords.push(keyword);
                }
            }
        });
        
        // Calculate score
        const totalKeywords = jobKeywords.length;

        const score = totalKeywords > 0 ?
            Math.round((matchedKeywords.length / totalKeywords) * 100) : 0;
        
        const isMatch = score >= 50; // Threshold for match
        
        return {
            score,
            isMatch,
            matchedKeywords,
            unmatchedKeywords,
            totalKeywords
        };
    }

    extractKeywords(text) {
        // Enhanced keyword extraction with industry-specific terms
        const commonWords = new Set([
            'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
            'by', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had',
            'will', 'would', 'could', 'should', 'may', 'might', 'can', 'must', 'shall',
            'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they',
            'me', 'him', 'her', 'us', 'them', 'my', 'your', 'his', 'her', 'its', 'our', 'their',
            'who', 'what', 'when', 'where', 'why', 'how', 'all', 'any', 'some', 'no', 'not',
            'only', 'own', 'same', 'so', 'than', 'too', 'very', 'just', 'now', 'also',
            'experience', 'work', 'working', 'job', 'position', 'role', 'team', 'company',
            'years', 'year', 'strong', 'good', 'excellent', 'required', 'preferred', 'ability'
        ]);

        // Extract meaningful phrases and single words
        const words = text.toLowerCase()
            .replace(/[^\w\s+#.-]/g, ' ')
            .split(/\s+/)
            .filter(word => word.length > 2 && !commonWords.has(word));

        // Extract phrases (2-4 words)
        const phrases = [];
        for (let i = 0; i < words.length - 1; i++) {
            const twoWord = words[i] + ' ' + words[i + 1];
            if (this.isValidPhrase(twoWord)) {
                phrases.push(twoWord);
            }
            
            if (i < words.length - 2) {
                const threeWord = words[i] + ' ' + words[i + 1] + ' ' + words[i + 2];
                if (this.isValidPhrase(threeWord)) {
                    phrases.push(threeWord);
                }
            }
            
            if (i < words.length - 3) {
                const fourWord = words[i] + ' ' + words[i + 1] + ' ' + words[i + 2] + ' ' + words[i + 3];
                if (this.isValidPhrase(fourWord)) {
                    phrases.push(fourWord);
                }
            }
        }

        // Combine and deduplicate
        const allKeywords = [...new Set([...words, ...phrases])];
        
        // Filter and prioritize technical terms, skills, and important keywords
        return allKeywords
            .filter(keyword => this.isImportantKeyword(keyword))
            .sort((a, b) => {
                // Prioritize by importance score
                const scoreA = this.getKeywordImportance(a);
                const scoreB = this.getKeywordImportance(b);
                return scoreB - scoreA;
            })
            .slice(0, 60); // Limit to top 60 keywords
    }

    isValidPhrase(phrase) {
        // Enhanced phrase validation
        const techTerms = /\b(java|python|javascript|typescript|react|angular|vue|node|express|spring|django|flask|sql|mysql|postgresql|mongodb|redis|elasticsearch|database|api|rest|graphql|web|mobile|cloud|aws|azure|gcp|docker|kubernetes|git|github|gitlab|jenkins|ci|cd|devops|agile|scrum|kanban|design|development|software|programming|coding|testing|qa|automation|ui|ux|html|css|sass|less|bootstrap|tailwind|jquery|webpack|babel|framework|library|algorithm|data|analysis|machine|learning|ai|artificial|intelligence|security|authentication|authorization|encryption|ssl|https|network|system|server|frontend|backend|fullstack|full-stack|microservices|architecture|scalability|performance|optimization|debugging|troubleshooting|problem|solving|leadership|management|communication|collaboration|teamwork|project|planning|strategy|business|requirements|stakeholder|client|customer|user|experience|interface|responsive|cross|browser|compatibility|version|control|deployment|production|staging|development|environment|monitoring|logging|analytics|metrics|reporting|dashboard|visualization|chart|graph|table|form|validation|error|handling|exception|async|synchronous|promise|callback|event|listener|observer|pattern|mvc|mvp|mvvm|solid|dry|kiss|yagni|tdd|bdd|unit|integration|end|functional|load|stress|performance|security|penetration|vulnerability|assessment|compliance|gdpr|hipaa|sox|pci|dss)\b/i;
        const skillTerms = /\b(bachelor|master|degree|certification|certified|experience|senior|lead|manager|director|architect|engineer|developer|analyst|specialist|consultant|coordinator|administrator|technician|intern|junior|mid|level|entry|professional|expert|advanced|intermediate|beginner|novice)\b/i;
        
        return (techTerms.test(phrase) || skillTerms.test(phrase)) && phrase.length >= 4;
    }

    isImportantKeyword(keyword) {
        if (keyword.length < 3) return false;
        
        // Enhanced importance scoring
        const veryImportantPatterns = [
            /\b(java|python|javascript|typescript|react|angular|vue|node|express|spring|django|flask)\b/i,
            /\b(sql|mysql|postgresql|mongodb|redis|elasticsearch|database)\b/i,
            /\b(aws|azure|gcp|google cloud|docker|kubernetes|jenkins|git|github|gitlab)\b/i,
            /\b(machine learning|ai|data science|analytics|big data|hadoop|spark)\b/i,
            /\b(senior|lead|manager|architect|principal|staff|director)\b/i
        ];
        
        const importantPatterns = [
            /\b(html|css|sass|less|bootstrap|tailwind|jquery|webpack|babel)\b/i,
            /\b(api|rest|graphql|microservices|devops|ci\/cd|agile|scrum|testing|qa)\b/i,
            /\b(mobile|ios|android|swift|kotlin|flutter|react native)\b/i,
            /\b(security|authentication|authorization|encryption|ssl|https)\b/i,
            /\b(bachelor|master|degree|certification|certified|experience)\b/i,
            /\b(communication|leadership|teamwork|problem solving|analytical)\b/i
        ];
        
        if (veryImportantPatterns.some(pattern => pattern.test(keyword))) {
            return true;
        }
        
        if (importantPatterns.some(pattern => pattern.test(keyword))) {
            return true;
        }
        
        return keyword.length >= 4;
    }

    getKeywordImportance(keyword) {
        // Scoring system for keyword importance
        let score = 0;
        
        // Technical skills get highest priority
        if (/\b(java|python|javascript|typescript|react|angular|vue|node|spring|django|flask|sql|mongodb|aws|azure|docker|kubernetes)\b/i.test(keyword)) {
            score += 10;
        }
        
        // Soft skills and experience levels
        if (/\b(senior|lead|manager|architect|experience|leadership|communication|teamwork)\b/i.test(keyword)) {
            score += 8;
        }
        
        // Tools and frameworks
        if (/\b(git|jenkins|webpack|babel|bootstrap|tailwind|jquery|sass|less)\b/i.test(keyword)) {
            score += 6;
        }
        
        // Methodologies and practices
        if (/\b(agile|scrum|devops|ci|cd|testing|qa|tdd|bdd)\b/i.test(keyword)) {
            score += 5;
        }
        
        // Length bonus
        score += Math.min(keyword.length / 2, 3);
        
        return score;
    }

    findPartialMatch(keyword, text) {
        // Enhanced partial matching with fuzzy logic
        const words = text.split(/\s+/);
        const keywordParts = keyword.split(/[\s-_]/);
        
        // Direct substring matching
        for (const word of words) {
            for (const part of keywordParts) {
                if (part.length > 3 && word.includes(part)) {
                    return word;
                }
            }
        }
        
        // Acronym matching
        if (keyword.length > 6) {
            const acronym = keyword.split(/\s+/).map(word => word[0]).join('').toLowerCase();
            if (acronym.length >= 2) {
                const acronymRegex = new RegExp(`\\b${acronym}\\b`, 'i');
                if (acronymRegex.test(text)) {
                    return acronym.toUpperCase();
                }
            }
        }
        
        // Fuzzy matching for similar words
        const threshold = 0.8;
        for (const word of words) {
            if (word.length > 3 && this.calculateSimilarity(keyword, word) >= threshold) {
                return word;
            }
        }
        
        return null;
    }

    calculateSimilarity(str1, str2) {
        // Levenshtein distance based similarity
        const matrix = [];
        const len1 = str1.length;
        const len2 = str2.length;
        
        for (let i = 0; i <= len2; i++) {
            matrix[i] = [i];
        }
        
        for (let j = 0; j <= len1; j++) {
            matrix[0][j] = j;
        }
        
        for (let i = 1; i <= len2; i++) {
            for (let j = 1; j <= len1; j++) {
                if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1,
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j] + 1
                    );
                }
            }
        }
        
        const maxLen = Math.max(len1, len2);
        return (maxLen - matrix[len2][len1]) / maxLen;
    }

    showProgress() {
        document.getElementById('progressSection').style.display = 'block';
        document.getElementById('resultsSection').style.display = 'none';
        
        // Scroll to progress section
        document.getElementById('progressSection').scrollIntoView({ 
            behavior: 'smooth',
            block: 'center'
        });
    }

    updateProgress(current, total, message) {
        const percentage = Math.round((current / total) * 100);
        document.getElementById('progressFill').style.width = percentage + '%';
        document.getElementById('progressPercentage').textContent = percentage + '%';
        document.getElementById('progressText').textContent = `${current} / ${total} resumes processed`;
        
        if (message) {
            document.getElementById('progressTitle').textContent = message;
        }
    }

    hideProgress() {
        document.getElementById('progressSection').style.display = 'none';
    }

    showScoreCheckerProgress() {
        document.getElementById('scoreCheckerProgressSection').style.display = 'block';
        document.getElementById('scoreCheckerResultsSection').style.display = 'none';

        // Scroll to progress section
        document.getElementById('scoreCheckerProgressSection').scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });
    }

    updateScoreCheckerProgress(current, total, message) {
        const percentage = Math.round((current / total) * 100);
        document.getElementById('scoreCheckerProgressFill').style.width = percentage + '%';
        document.getElementById('scoreCheckerProgressPercentage').textContent = percentage + '%';
        document.getElementById('scoreCheckerProgressText').textContent = `${current} / ${total} resumes processed`;

        if (message) {
            document.getElementById('scoreCheckerProgressTitle').textContent = message;
        }
    }

    hideScoreCheckerProgress() {
        document.getElementById('scoreCheckerProgressSection').style.display = 'none';
    }

    displayResults() {
        if (this.results.length === 0) return;
        
        // Sort results by score (highest first)
        this.results.sort((a, b) => b.score - a.score);
        
        document.getElementById('resultsSection').style.display = 'block';
        
        // Update stats
        this.updateStats();
        
        // Display results with staggered animation
        const resultsGrid = document.getElementById('resultsGrid');
        resultsGrid.innerHTML = '';
        
        this.results.forEach((result, index) => {
            setTimeout(() => {
                const card = this.createResumeCard(result);
                resultsGrid.appendChild(card);
            }, index * 100); // Stagger animations
        });
        
        // Scroll to results
        setTimeout(() => {
            document.getElementById('resultsSection').scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            });
        }, 500);
    }

    displayScoreCheckerResults() {
        if (this.scoreCheckerResults.length === 0) return;

        document.getElementById('scoreCheckerResultsSection').style.display = 'block';

        // Update stats
        this.updateScoreCheckerStats();

        // Display results
        const resultsGrid = document.getElementById('scoreCheckerResultsGrid');
        resultsGrid.innerHTML = '';

        this.scoreCheckerResults.forEach((result, index) => {
            setTimeout(() => {
                const card = this.createResumeCard(result);
                resultsGrid.appendChild(card);
            }, index * 100);
        });

        // Scroll to results
        setTimeout(() => {
            document.getElementById('scoreCheckerResultsSection').scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }, 500);
    }

    createResumeCard(result) {
        const card = document.createElement('div');
        card.className = 'resume-card';
        
        const scoreClass = result.score >= 70 ? 'score-high' : 
                          result.score >= 40 ? 'score-medium' : 'score-low';
        
        const matchClass = result.isMatch ? 'match-yes' : 'match-no';
        const matchText = result.isMatch ? '✓ STRONG MATCH' : '✗ WEAK MATCH';
        const matchIcon = result.isMatch ? '🎯' : '⚠️';
        
        card.innerHTML = `
            <div class="card-header">
                <h3 class="resume-name" title="${result.fileName}">${result.fileName}</h3>
                <div class="score-badge ${scoreClass}">${result.score}%</div>
            </div>
            
            <div class="match-status ${matchClass}">
                <span>${matchIcon}</span>
                <span>${matchText}</span>
            </div>
            
            ${result.error ? `<div class="error-message">⚠️ ${result.error}</div>` : ''}
            
            <div class="keywords-section">
                <h4>✅ Matched Keywords (${result.matchedKeywords.length})</h4>
                <div class="keywords-list">
                    ${result.matchedKeywords.slice(0, 15).map(keyword => 
                        `<span class="keyword-tag keyword-matched">${keyword}</span>`
                    ).join('')}
                    ${result.matchedKeywords.length > 15 ? 
                        `<span class="keyword-tag keyword-matched">+${result.matchedKeywords.length - 15} more</span>` : ''}
                </div>
            </div>
            

            
            <div class="keywords-section">
                <h4>❌ Missing Keywords (${result.unmatchedKeywords.length})</h4>
                <div class="keywords-list">
                    ${result.unmatchedKeywords.slice(0, 12).map(keyword => 
                        `<span class="keyword-tag keyword-unmatched">${keyword}</span>`
                    ).join('')}
                    ${result.unmatchedKeywords.length > 12 ? 
                        `<span class="keyword-tag keyword-unmatched">+${result.unmatchedKeywords.length - 12} more</span>` : ''}
                </div>
            </div>
        `;
        
        return card;
    }

    updateStats() {
        const totalResumes = this.results.length;
        const matchedResumes = this.results.filter(r => r.isMatch).length;
        const averageScore = Math.round(this.results.reduce((sum, r) => sum + r.score, 0) / totalResumes);
        const highScores = this.results.filter(r => r.score >= 70).length;
        const perfectScores = this.results.filter(r => r.score >= 90).length;
        
        const statsContainer = document.getElementById('resultsStats');
        statsContainer.innerHTML = `
            <div class="stat-item">
                <div class="stat-number">${totalResumes}</div>
                <div class="stat-label">Total Resumes</div>
            </div>
            <div class="stat-item">
                <div class="stat-number">${matchedResumes}</div>
                <div class="stat-label">Strong Matches</div>
            </div>
            <div class="stat-item">
                <div class="stat-number">${averageScore}%</div>
                <div class="stat-label">Average Score</div>
            </div>
            <div class="stat-item">
                <div class="stat-number">${highScores}</div>
                <div class="stat-label">High Scores (70%+)</div>
            </div>
            <div class="stat-item">
                <div class="stat-number">${perfectScores}</div>
                <div class="stat-label">Excellent (90%+)</div>
            </div>
        `;
    }

    updateScoreCheckerStats() {
        const totalResumes = this.scoreCheckerResults.length;
        const matchedResumes = this.scoreCheckerResults.filter(r => r.isMatch).length;
        const averageScore = Math.round(this.scoreCheckerResults.reduce((sum, r) => sum + r.score, 0) / totalResumes);
        const highScores = this.scoreCheckerResults.filter(r => r.score >= 70).length;
        const perfectScores = this.scoreCheckerResults.filter(r => r.score >= 90).length;

        const statsContainer = document.getElementById('scoreCheckerResultsStats');
        statsContainer.innerHTML = `
            <div class="stat-item">
                <div class="stat-number">${totalResumes}</div>
                <div class="stat-label">Total Resumes</div>
            </div>
            <div class="stat-item">
                <div class="stat-number">${matchedResumes}</div>
                <div class="stat-label">Strong Matches</div>
            </div>
            <div class="stat-item">
                <div class="stat-number">${averageScore}%</div>
                <div class="stat-label">Average Score</div>
            </div>
            <div class="stat-item">
                <div class="stat-number">${highScores}</div>
                <div class="stat-label">High Scores (70%+)</div>
            </div>
            <div class="stat-item">
                <div class="stat-number">${perfectScores}</div>
                <div class="stat-label">Excellent (90%+)</div>
            </div>
        `;
    }

    sortResults() {
        const sortBy = document.getElementById('sortSelect').value;
        
        switch (sortBy) {
            case 'name':
                this.results.sort((a, b) => a.fileName.localeCompare(b.fileName));
                break;
            case 'matches':
                this.results.sort((a, b) => b.matchedKeywords.length - a.matchedKeywords.length);
                break;
            default: // score
                this.results.sort((a, b) => b.score - a.score);
        }
        
        // Re-display results with new sorting
        const resultsGrid = document.getElementById('resultsGrid');
        resultsGrid.innerHTML = '';
        
        this.results.forEach((result, index) => {
            setTimeout(() => {
                const card = this.createResumeCard(result);
                resultsGrid.appendChild(card);
            }, index * 50);
        });
    }

    exportResults() {
        if (this.results.length === 0) {
            this.showMessage('No results to export', 'error');
            return;
        }
        
        const csvContent = this.generateCSV();
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `ats-analysis-results-${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        this.showMessage('Results exported successfully!', 'success');
    }

    exportScoreCheckerResults() {
        if (this.scoreCheckerResults.length === 0) {
            this.showMessage('No results to export', 'error');
            return;
        }

        const headers = [
            'Resume Name',
            'Match Score (%)',
            'Match Status',
            'Total Keywords',
            'Matched Keywords Count',
            'Matched Keywords',
            'Missing Keywords Count',
            'Missing Keywords (Top 20)',
            'Analysis Date'
        ];

        const rows = this.scoreCheckerResults.map(result => [
            result.fileName,
            result.score,
            result.isMatch ? 'STRONG MATCH' : 'WEAK MATCH',
            result.totalKeywords,
            result.matchedKeywords.length,
            result.matchedKeywords.join('; '),
            result.unmatchedKeywords.length,
            result.unmatchedKeywords.slice(0, 20).join('; '),
            new Date().toISOString().split('T')[0]
        ]);

        const csvRows = [headers, ...rows].map(row =>
            row.map(field => `"${String(field).replace(/"/g, '""')}"`).join(',')
        );

        const csvContent = csvRows.join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `score-checker-results-${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        this.showMessage('Results exported successfully!', 'success');
    }

    generateCSV() {
        const headers = [
            'Resume Name',
            'Match Score (%)',
            'Match Status',
            'Total Keywords',
            'Matched Keywords Count',
            'Matched Keywords',
            'Missing Keywords Count',
            'Missing Keywords (Top 20)',
            'Analysis Date'
        ];
        
        const rows = this.results.map(result => [
            result.fileName,
            result.score,
            result.isMatch ? 'STRONG MATCH' : 'WEAK MATCH',
            result.totalKeywords,
            result.matchedKeywords.length,
            result.matchedKeywords.join('; '),
            result.unmatchedKeywords.length,
            result.unmatchedKeywords.slice(0, 20).join('; '),
            new Date().toISOString().split('T')[0]
        ]);
        
        const csvRows = [headers, ...rows].map(row => 
            row.map(field => `"${String(field).replace(/"/g, '""')}"`).join(',')
        );
        
        return csvRows.join('\n');
    }

    clearAll() {
        // Confirm before clearing
        // if (this.results.length > 0) {
        //     if (!confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
        //         return;
        //     }
        // }
        
        this.uploadedFiles = [];
        this.results = [];
        this.updateFilesList();
        this.updateProcessButton();
        document.getElementById('jobTitle').value = '';
        document.getElementById('jobDescription').value = '';
        document.getElementById('resultsSection').style.display = 'none';
        document.getElementById('progressSection').style.display = 'none';
        
        // Clear file input
        document.getElementById('fileInput').value = '';
        
        this.showMessage('All data cleared successfully', 'success');
    }

    clearScoreChecker() {
        // Confirm before clearing
        // if (this.scoreCheckerResults.length > 0) {
        //     if (!confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
        //         return;
        //     }
        // }

        this.uploadedFile = null;
        this.scoreCheckerResults = [];
        this.updateScoreCheckerFilesList();
        this.updateScoreCheckerProcessButton();
        document.getElementById('scoreCheckerJD').value = '';
        document.getElementById('scoreCheckerResultsSection').style.display = 'none';
        document.getElementById('scoreCheckerProgressSection').style.display = 'none';

        // Clear file input
        document.getElementById('scoreCheckerFileInput').value = '';

        // this.showMessage('All data cleared successfully', 'success');
    }

    showMessage(message, type) {
        // Enhanced message display with auto-dismiss
        const messageDiv = document.createElement('div');
        // messageDiv.className = type === 'error' ? 'error-message' : 'success-message';
        // messageDiv.innerHTML = `
        //     <span>${type === 'error' ? '⚠️' : '✅'}</span>
        //     <span>${message}</span>
        // `;
        
        const container = document.querySelector('.input-section');
        container.insertBefore(messageDiv, container.firstChild);
        
        // Auto-dismiss after 5 seconds
        setTimeout(() => {
            messageDiv.style.opacity = '0';
            messageDiv.style.transform = 'translateY(-20px)';
            setTimeout(() => {
                if (messageDiv.parentNode) {
                    messageDiv.remove();
                }
            }, 300);
        }, 5000);
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

// Initialize the application
const tracker = new ATSTrackerPro();

// Add some interactive enhancements
document.addEventListener('DOMContentLoaded', function() {
    // Add smooth scrolling for all internal links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Ctrl/Cmd + Enter to process resumes
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            const processBtn = document.getElementById('processBtn');
            if (!processBtn.disabled) {
                processBtn.click();
            }
        }
        
        // Escape to clear all
        if (e.key === 'Escape' && e.shiftKey) {
            tracker.clearAll();
        }
    });
    
    // Add tooltips for better UX
    const tooltips = {
        'processBtn': 'Keyboard shortcut: Ctrl/Cmd + Enter',
        'clearBtn': 'Keyboard shortcut: Shift + Escape',
        'exportBtn': 'Export results as CSV file'
    };
    
    Object.entries(tooltips).forEach(([id, text]) => {
        const element = document.getElementById(id);
        if (element) {
            element.title = text;
        }
    });
});

// Performance monitoring
if ('performance' in window) {
    window.addEventListener('load', function() {
        setTimeout(function() {
            const perfData = performance.getEntriesByType('navigation')[0];
            console.log(`ATS Tracker loaded in ${Math.round(perfData.loadEventEnd - perfData.fetchStart)}ms`);
        }, 0);
    });
}
