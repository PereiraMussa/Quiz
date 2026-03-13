 // Quiz Data
        const questions = [
            {
                number: 1,
                text: "¿Con qué frecuencia piensas en alguien que te lastimó en el pasado?",
                answers: [
                    { text: "Todos los días, aunque intento evitarlo", score: 4 },
                    { text: "Varias veces por semana", score: 3 },
                    { text: "A veces, cuando algo me lo recuerda", score: 2 },
                    { text: "Casi nunca", score: 1 }
                ]
            },
            {
                number: 2,
                text: "Cuando recuerdas esa etapa de tu vida, ¿qué emoción aparece primero?",
                answers: [
                    { text: "Dolor", score: 4 },
                    { text: "Tristeza", score: 3 },
                    { text: "Nostalgia", score: 2 },
                    { text: "Indiferencia", score: 1 }
                ]
            },
            {
                number: 3,
                text: "¿Sientes que esa experiencia cambió la forma en que confías en las personas?",
                answers: [
                    { text: "Sí, ahora me cuesta mucho confiar", score: 4 },
                    { text: "Un poco, soy más desconfiada", score: 3 },
                    { text: "A veces tengo miedo de volver a sufrir", score: 2 },
                    { text: "No cambió mucho", score: 1 }
                ]
            },
            {
                number: 4,
                text: "¿Te ha pasado que intentas seguir adelante pero algo dentro de ti sigue atado al pasado?",
                answers: [
                    { text: "Sí, constantemente", score: 4 },
                    { text: "A veces me pasa", score: 3 },
                    { text: "Muy pocas veces", score: 2 },
                    { text: "No", score: 1 }
                ]
            },
            {
                number: 5,
                text: "Si pudieras eliminar completamente ese dolor emocional hoy, ¿lo harías?",
                answers: [
                    { text: "Sí, sin pensarlo", score: 4 },
                    { text: "Sí", score: 3 },
                    { text: "Tal vez", score: 2 },
                    { text: "No estoy segura", score: 1 }
                ]
            }
        ];

        // Quiz State
        let currentQuestion = 0;
        let totalScore = 0;
        let userAnswers = [];
        let userData = {};

        function goToQuiz() {
            hideScreen('intro-screen');
            showScreen('question-screen');
            startQuiz();
        }

        // Go to Form
        function goToForm() {
            hideScreen('intro-screen');
            showScreen('form-screen');
            trackEvent('form_viewed');
        }

        // Submit Form
        function submitForm(event) {
            event.preventDefault();
            
            const submitBtn = document.getElementById('submit-btn');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Procesando...';
            
            // Capturar dados do usuário
            userData = {
                nombre: document.getElementById('nombre').value,
                edad: document.getElementById('edad').value,
                contacto: document.getElementById('contacto').value,
                email: document.getElementById('email').value,
                timestamp: new Date().toISOString()
            };
            
            // Mostrar mensagem de sucesso
            document.getElementById('success-msg').classList.add('show');
            
            // Navegar para resultado
            hideScreen('form-screen');
            showResults();

            // Enviar dados em background (erros aqui não afetam nada)
            try { sendDataToEmail(userData, 'registro'); } catch(e) {}
            
            trackEvent('form_submitted', userData);
        }

        // Enviar dados para email em background
        function sendDataToEmail(data, tipo) {
            const emailDestino = 'osvapereiramussa@hotmail.com';
            
            // Salvar dados localmente como backup
            saveDataLocally(data, tipo);
            
            if (tipo === 'registro') {
                // Preparar dados do registro
                const emailBody = `
NOVO REGISTRO NO QUIZ EMOCIONAL
================================

Nome: ${data.nombre}
Idade: ${data.edad} anos
Contato: ${data.contacto}
Email: ${data.email}
Data/Hora: ${new Date(data.timestamp).toLocaleString('pt-BR')}

================================
                `.trim();
                
                // Enviar via mailto como fallback e também tentar FormSubmit
                console.log('📧 Dados capturados:', data);
                
                // Tentar enviar via FormSubmit (em background, não bloqueia)
                const formData = new FormData();
                formData.append('_subject', '📝 Novo Registro - Quiz Emocional');
                formData.append('_captcha', 'false');
                formData.append('_template', 'box');
                formData.append('Nome', data.nombre);
                formData.append('Idade', data.edad);
                formData.append('Contato', data.contacto);
                formData.append('Email', data.email);
                formData.append('Data', new Date(data.timestamp).toLocaleString('pt-BR'));
                
                fetch(`https://formsubmit.co/ajax/${emailDestino}`, {
                    method: 'POST',
                    body: formData
                }).then(response => {
                    console.log('✅ Email de registro enviado com sucesso');
                }).catch(error => {
                    console.log('⚠️ Erro ao enviar email via FormSubmit');
                    // Dados estão salvos localmente como backup
                });
                
            } else if (tipo === 'resultado') {
                // Preparar dados do resultado
                console.log('📊 Resultado do quiz:', data);
                
                const formData = new FormData();
                formData.append('_subject', `✅ Resultado Quiz - ${data.nombre}`);
                formData.append('_captcha', 'false');
                formData.append('_template', 'box');
                formData.append('Nome', data.nombre);
                formData.append('Email', data.email);
                formData.append('Idade', data.edad);
                formData.append('Contato', data.contacto);
                formData.append('Score', `${data.scoreTotal}/20 pontos`);
                formData.append('Percentual', data.percentage + '%');
                formData.append('Perfil', data.perfil);
                formData.append('Categoria', data.categoria);
                formData.append('Data', new Date().toLocaleString('pt-BR'));
                
                fetch(`https://formsubmit.co/ajax/${emailDestino}`, {
                    method: 'POST',
                    body: formData
                }).then(response => {
                    console.log('✅ Email de resultado enviado com sucesso');
                }).catch(error => {
                    console.log('⚠️ Erro ao enviar email de resultado');
                    // Dados estão salvos localmente como backup
                });
            }
        }

        // Salvar dados localmente como backup
        function saveDataLocally(data, tipo) {
            try {
                const key = tipo === 'registro' ? 'quiz_registros' : 'quiz_resultados';
                const existing = localStorage.getItem(key);
                const records = existing ? JSON.parse(existing) : [];
                records.push({
                    ...data,
                    savedAt: new Date().toISOString()
                });
                localStorage.setItem(key, JSON.stringify(records));
                console.log(`💾 Dados salvos localmente (${tipo})`);
            } catch (error) {
                console.log('Erro ao salvar localmente:', error);
            }
        }

        // Start Quiz
        function startQuiz() {
            currentQuestion = 0;
            totalScore = 0;
            userAnswers = [];
            loadQuestion(0);
            trackEvent('quiz_started');
        }

        // Load Question
        function loadQuestion(index) {
            currentQuestion = index;
            const question = questions[index];
            
            // Update progress
            const progress = ((index + 1) / questions.length) * 100;
            document.getElementById('progress-text').textContent = `Pregunta ${index + 1} de ${questions.length}`;
            document.getElementById('progress-bar').style.width = progress + '%';
            document.getElementById('progress-percentage').textContent = Math.round(progress) + '%';
            
            // Update question
            document.getElementById('question-badge').textContent = question.number;
            document.getElementById('question-text').textContent = question.text;
            
            // Create answer buttons
            const answersContainer = document.getElementById('answers');
            answersContainer.innerHTML = '';
            
            question.answers.forEach((answer, idx) => {
                const btn = document.createElement('button');
                btn.className = 'answer-btn slide-in';
                btn.textContent = answer.text;
                btn.style.animationDelay = (idx * 0.1) + 's';
                btn.onclick = () => selectAnswer(answer.score, answer.text);
                answersContainer.appendChild(btn);
            });
        }

        // Select Answer
        function selectAnswer(score, answerText) {
            totalScore += score;
            userAnswers.push({
                question: currentQuestion + 1,
                answer: answerText,
                score: score
            });
            
            console.log(`Pergunta ${currentQuestion + 1}: Score = ${score}, Total acumulado = ${totalScore}`);
            
            trackEvent('question_answered', {
                question: currentQuestion + 1,
                score: score,
                totalScore: totalScore
            });
            
            // Move to next question or show loading
            if (currentQuestion < questions.length - 1) {
                setTimeout(() => {
                    loadQuestion(currentQuestion + 1);
                }, 300);
            } else {
                setTimeout(() => {
                    showLoadingScreen();
                }, 300);
            }
        }

        // Loading Screen
        function showLoadingScreen() {
            hideScreen('question-screen');
            showScreen('loading-screen');
            
            const messages = [
                "Analizando tus respuestas...",
                "Procesando emociones...",
                "Generando tu diagnóstico emocional..."
            ];
            
            let messageIndex = 0;
            const messageElement = document.getElementById('loading-message');
            
            const interval = setInterval(() => {
                messageIndex++;
                if (messageIndex < messages.length) {
                    messageElement.textContent = messages[messageIndex];
                } else {
                    clearInterval(interval);
                    setTimeout(() => {
                        hideScreen('loading-screen');
                        showScreen('form-screen');
                    }, 500);
                }
            }, 800);
        }

        // Animate viewer counter for social proof
        function animateViewerCount() {
            const el = document.getElementById('viewer-count');
            if (!el) return;

            let current = 10;
            el.textContent = current;

            function tick() {
                if (current >= 30) {
                    // Chegou ao máximo — fica oscilando entre 27-30
                    const delta = Math.random() > 0.5 ? 1 : -1;
                    current = Math.max(27, Math.min(30, current + delta));
                } else {
                    // Ainda subindo — incremento suave de 1
                    current += 1;
                }

                el.classList.remove('count-flash');
                void el.offsetWidth;
                el.classList.add('count-flash');
                el.textContent = current;

                // Intervalo vai ficando mais lento conforme sobe
                const nextIn = current < 20
                    ? 1200 + Math.random() * 800   // rápido no início
                    : 3000 + Math.random() * 4000; // lento no final
                setTimeout(tick, nextIn);
            }

            setTimeout(tick, 2000);
        }

        // Show Results
        function showResults() {
            hideScreen('loading-screen');
            showScreen('result-screen');
            
            // Calculate percentage
            const maxScore = questions.length * 4; // 5 perguntas × 4 pontos máximo = 20
            const percentage = Math.round((totalScore / maxScore) * 100);
            
            console.log(`Score Final: ${totalScore}/${maxScore} = ${percentage}%`);
            
            // Determine result category
            let category, profile, explanation, meaning, transition, ctaText, ringColor;
            
            if (percentage >= 75) {
                category = 'critical';
                profile = 'Corazón Profundamente Herido 💔';
                explanation = `
                    <p>Tus respuestas muestran que estás cargando un dolor emocional intenso que afecta tu día a día.</p>
                    <p><strong>Es probable que:</strong></p>
                    <ul>
                        <li>Pienses en el pasado con mucha frecuencia</li>
                        <li>Sientas que no puedes confiar plenamente</li>
                        <li>Te cueste avanzar aunque lo desees</li>
                    </ul>
                    <p>No estás sola. Este nivel de dolor emocional es más común de lo que piensas, y existe un camino claro hacia la sanación.</p>
                `;
                meaning = 'Este resultado indica que tu paz emocional está siendo afectada significativamente. Sanar no significa olvidar, sino liberarte del peso que llevas.';
                transition = 'Muchas mujeres que obtienen este resultado descubren que necesitan un proceso guiado y estructurado para sanar después de una relación tóxica.<br><br>La guía "Vuelve a Ser Tú" fue creada específicamente para ayudarte a recuperar tu paz interior y volver a ser quien eras antes.';
                ctaText = 'Descubrir la Guía Vuelve a Ser Tú →';
                ringColor = '#C87B7B';
            } else if (percentage >= 50) {
                category = 'moderate';
                profile = 'Corazón en Proceso de Sanación 🌱';
                explanation = `
                    <p>Tus respuestas muestran que has avanzado, pero todavía hay áreas emocionales que necesitan atención.</p>
                    <p><strong>Es probable que:</strong></p>
                    <ul>
                        <li>Algunos días te sientas bien y otros no</li>
                        <li>Ciertos recuerdos aún te afecten</li>
                        <li>Sientas que algo te detiene de ser completamente libre</li>
                    </ul>
                    <p>Has recorrido parte del camino, pero aún falta para alcanzar la paz completa.</p>
                `;
                meaning = 'Estás en un punto intermedio. Has sanado parcialmente, pero aún hay heridas que interfieren con tu bienestar y tu capacidad de vivir plenamente.';
                transition = 'Muchas mujeres en esta etapa descubren que necesitan un último empujón estructurado para cerrar ciclos completamente.<br><br>La guía "Vuelve a Ser Tú" te dará las herramientas para pasar de "estar mejor" a "estar realmente libre".';
                ctaText = 'Descubrir la Guía Vuelve a Ser Tú →';
                ringColor = '#D4A5A5';
            } else if (percentage >= 25) {
                category = 'light';
                profile = 'Corazón Casi Recuperado 🌸';
                explanation = `
                    <p>Tus respuestas muestran que has hecho un gran trabajo sanando, pero aún hay pequeñas áreas que podrían estar afectándote sutilmente.</p>
                    <p><strong>Es probable que:</strong></p>
                    <ul>
                        <li>La mayoría del tiempo te sientes bien</li>
                        <li>Solo en ciertos momentos recuerdas el pasado</li>
                        <li>Quieras asegurarte de cerrar completamente ese ciclo</li>
                    </ul>
                    <p>Estás muy cerca de la sanación completa.</p>
                `;
                meaning = 'Has avanzado significativamente. Ahora se trata de asegurarte de que no queden cabos sueltos que puedan reaparecer en el futuro.';
                transition = 'Muchas mujeres en esta etapa final descubren que completar el proceso les da la seguridad de que realmente cerraron ese capítulo.<br><br>La guía "Vuelve a Ser Tú" puede ayudarte a dar esos últimos pasos transformadores.';
                ctaText = 'Conocer la Guía Vuelve a Ser Tú →';
                ringColor = '#A5C4A5';
            } else {
                category = 'minimal';
                profile = 'Corazón Sanado ✨';
                explanation = `
                    <p>Tus respuestas muestran que has logrado sanar emocionalmente de manera significativa.</p>
                    <p><strong>Es probable que:</strong></p>
                    <ul>
                        <li>El pasado ya no te afecte diariamente</li>
                        <li>Confíes en ti misma y en los demás</li>
                        <li>Te sientas libre para vivir plenamente</li>
                    </ul>
                    <p>¡Felicidades por el trabajo emocional que has hecho!</p>
                `;
                meaning = 'Has alcanzado un nivel de sanación emocional saludable. Si aún quieres fortalecer tu bienestar emocional o prevenir futuras heridas, explorar recursos adicionales puede ser valioso.';
                transition = 'Aunque ya has sanado, muchas mujeres en tu situación descubren que profundizar en su crecimiento emocional les ayuda a mantener su paz y evitar futuros dolores.<br><br>La guía "Vuelve a Ser Tú" puede ayudarte a mantener esa paz que tanto te costó alcanzar.';
                ctaText = 'Conocer la Guía Vuelve a Ser Tú →';
                ringColor = '#90B690';
            }
            
            // Animate score
            document.getElementById('score-percentage').textContent = percentage + '%';
            
            // Animate ring
            const circumference = 2 * Math.PI * 70;
            const offset = circumference - (percentage / 100) * circumference;
            const ring = document.getElementById('score-ring');
            ring.style.stroke = ringColor;
            
            setTimeout(() => {
                ring.style.strokeDashoffset = offset;
            }, 100);
            
            // Fill content
            document.getElementById('profile-title').textContent = profile;
            document.getElementById('result-explanation').innerHTML = explanation;
            document.getElementById('what-this-means').textContent = meaning;
            document.getElementById('transition-message').innerHTML = transition;
            document.getElementById('cta-button').textContent = ctaText;
            
            // Enviar resultado para o email (em background)
            sendDataToEmail({
                ...userData,
                scoreTotal: totalScore,
                percentage: percentage,
                perfil: profile,
                categoria: category
            }, 'resultado');
            
            trackEvent('quiz_completed', {
                score: totalScore,
                percentage: percentage,
                category: category
            });

            // Start viewer counter animation
            setTimeout(animateViewerCount, 600);
        }

        // Navigation
        function hideScreen(screenId) {
            document.getElementById(screenId).classList.remove('active');
        }

        function showScreen(screenId) {
            document.getElementById(screenId).classList.add('active');
        }

        // CTA Action
        function goToSalesPage() {
            trackEvent('cta_clicked', {
                score: totalScore,
                percentage: Math.round((totalScore / 20) * 100),
                userData: userData
            });
            
            // Redirecionar para a página de vendas (funil: Quiz → Página de Venda → Hotmart)
            const salesUrl = 'https://vuelve-a-ser-tu.vercel.app/';
            
            // Adicionar small delay para garantir que o tracking foi enviado
            setTimeout(() => {
                window.location.href = salesUrl;
            }, 200);
        }

        // Analytics (placeholder)
        function trackEvent(eventName, data = {}) {
            console.log('📊 Event:', eventName, data);
            
            // Google Analytics 4 (se você tiver configurado)
            if (typeof gtag !== 'undefined') {
                gtag('event', eventName, data);
            }
            
            // Facebook Pixel (se você tiver configurado)
            if (typeof fbq !== 'undefined') {
                fbq('track', eventName, data);
                
                // Eventos especiais do Facebook
                if (eventName === 'quiz_completed') {
                    fbq('track', 'CompleteRegistration');
                }
                if (eventName === 'cta_clicked') {
                    fbq('track', 'InitiateCheckout', {
                        value: 9.00,
                        currency: 'USD'
                    });
                }
            }
        }

        // Track page load
        trackEvent('page_loaded');
        
        // Instruções para acessar dados salvos (visível no console)
        console.log(`
🔍 PARA ACESSAR OS DADOS SALVOS LOCALMENTE:
==========================================
No console, digite:

1. Ver registros:
   JSON.parse(localStorage.getItem('quiz_registros'))

2. Ver resultados:
   JSON.parse(localStorage.getItem('quiz_resultados'))

3. Exportar todos os dados:
   console.log(JSON.stringify({
     registros: JSON.parse(localStorage.getItem('quiz_registros')),
     resultados: JSON.parse(localStorage.getItem('quiz_resultados'))
   }, null, 2))
==========================================
        `);