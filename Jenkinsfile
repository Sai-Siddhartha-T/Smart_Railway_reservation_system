pipeline {
    agent any

    environment {
        REGISTRY = "local"
        IMAGE_TAG = "latest"
        BACKEND_PORT = "${env.BACKEND_PORT ?: '8085'}"
    }

    stages {
        stage('Checkout') {
            steps {
                echo 'Checking out project repository...'
                checkout scm
            }
        }

        stage('Validate Configuration') {
            steps {
                echo 'Validating workspace structure and configuration...'
                sh 'test -f docker-compose.yml'
                sh 'test -f .env.example'
            }
        }

        stage('Java 25 Runtime') {
            steps {
                echo 'Checking that the Jenkins agent uses Java 25...'
                sh '''
                    java -version 2>&1 | grep -Eq 'version "25([.]|")'
                '''
            }
        }

        stage('Backend Build & Test') {
            steps {
                dir('backend') {
                    echo 'Compiling Spring Boot backend and running unit tests...'
                    sh 'mvn clean test package -DskipTests=false'
                }
            }
            post {
                always {
                    junit testResults: 'backend/target/surefire-reports/*.xml', allowEmptyResults: true
                }
            }
        }

        stage('Frontend Build & Validation') {
            steps {
                dir('frontend') {
                    echo 'Validating Next.js frontend dependencies and building production assets...'
                    sh 'npm install'
                    sh 'npm run build'
                }
            }
        }

        stage('AI Service Verification') {
            steps {
                dir('ai_microservice') {
                    echo 'Verifying Python FastAPI AI Microservice...'
                    sh 'python -m py_compile main.py'
                }
            }
        }

        stage('Docker Image Packaging') {
            steps {
                echo 'Building container images for all three services...'
                sh 'docker build -t railway-backend:${IMAGE_TAG} ./backend'
                sh 'docker build -t railway-ai:${IMAGE_TAG} ./ai_microservice'
                sh 'docker build -t railway-frontend:${IMAGE_TAG} ./frontend'
            }
        }

        stage('Deploy Stack (Docker Compose)') {
            steps {
                echo 'Starting localized microservice stack via Docker Compose...'
                sh 'docker compose down --remove-orphans || true'
                sh 'docker compose up -d'
            }
        }

        stage('Smoke Health Checks') {
            steps {
                echo 'Awaiting services readiness...'
                sleep time: 15, unit: 'SECONDS'
                sh 'curl -f http://localhost:${BACKEND_PORT}/actuator/health || curl -f http://localhost:8080/actuator/health || exit 1'
                sh 'curl -f http://localhost:8000/health || exit 1'
                sh 'curl -f http://localhost:3000 || exit 1'
            }
        }

        stage('JMeter Load Testing') {
            steps {
                echo 'Executing bounded JMeter performance test...'
                sh '''
                    mkdir -p jmeter/results
                    jmeter -n -t jmeter/railway_load_test.jmx -l jmeter/results/run.jtl -e -o jmeter/results/dashboard || true
                '''
                archiveArtifacts artifacts: 'jmeter/results/**', allowEmptyArchive: true
            }
        }
    }

    post {
        always {
            echo 'Collecting container diagnostic logs...'
            sh 'docker compose logs --tail=50 > container_diagnostics.log || true'
            archiveArtifacts artifacts: 'container_diagnostics.log', allowEmptyArchive: true
        }
        cleanup {
            echo 'Stopping test containers...'
            sh 'docker compose down || true'
        }
    }
}
