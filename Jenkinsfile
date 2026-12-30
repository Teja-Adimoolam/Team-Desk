```groovy
pipeline {
    agent any

    stages {

        stage('Checkout') {
            steps {
                checkout scm
                echo 'TeamDesk source code downloaded!'
            }
        }

        stage('Python Version') {
            steps {
                bat 'python --version'
            }
        }

        stage('Backend Validation') {
            steps {
                bat 'python -m compileall backend'
                echo 'Backend validation completed!'
            }
        }

        stage('Docker Access Check') {
            steps {
                bat '"C:/Users/teja3/AppData/Local/Programs/DockerDesktop/resources/bin/docker.exe" version'
            }
        }

        stage('Docker Image Build') {
            steps {
                bat '"C:/Users/teja3/AppData/Local/Programs/DockerDesktop/resources/bin/docker.exe" build -t teamdesk-backend:latest ./backend'
                echo 'TeamDesk Docker image built successfully!'
            }
        }

        stage('Docker Compose Check') {
            steps {
                bat '"C:/Users/teja3/AppData/Local/Programs/DockerDesktop/resources/bin/docker-compose.exe" version'
                echo 'Docker Compose verification completed!'
            }
        }

        stage('Environment File Access Check') {
            steps {
                bat '''
                    if exist "C:/Users/teja3/TeamDesk/backend/.env" (
                        echo Secure environment file is accessible!
                    ) else (
                        echo ERROR: Environment file not accessible!
                        exit /b 1
                    )
                '''
            }
        }
    }
}
```