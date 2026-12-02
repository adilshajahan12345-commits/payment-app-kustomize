pipeline {
    agent any

    options {
        skipDefaultCheckout(true)
    }

    environment {
        AWS_REGION = 'ap-southeast-2'
        REGISTRY = '501634099654.dkr.ecr.ap-southeast-2.amazonaws.com'
        IMAGE = 'payment-app'
        S3_BUCKET = 'kustomize-devops-artifacts'
        IMAGE_TAG = "kustomize-${BUILD_NUMBER}"
    }

    stages {

        stage('Git Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build') {
            steps {
                sh 'npm run build'
            }
        }

        stage('Unit Test') {
            steps {
                sh 'npm test'
            }
        }

        stage('Code Quality') {
            steps {
                script {
                    def scannerHome = tool 'SonarScanner'

                    withSonarQubeEnv('SonarQube') {
                        sh """
                            ${scannerHome}/bin/sonar-scanner \
                            -Dsonar.projectKey=payment-app-kustomize \
                            -Dsonar.sources=app.js \
                            -Dsonar.tests=app.test.js
                        """
                    }
                }
            }
        }

        stage('Quality Gate') {
            steps {
                timeout(time: 5, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
            }
        }

        stage('Docker Login') {
            steps {
                sh '''
                    aws ecr get-login-password --region $AWS_REGION |
                    docker login --username AWS --password-stdin $REGISTRY
                '''
            }
        }

        stage('Docker Build') {
            steps {
                sh 'docker build -t $IMAGE:$IMAGE_TAG .'
            }
        }

        stage('Docker Tag') {
            steps {
                sh 'docker tag $IMAGE:$IMAGE_TAG $REGISTRY/$IMAGE:$IMAGE_TAG'
            }
        }

        stage('Docker Push') {
            steps {
                sh 'docker push $REGISTRY/$IMAGE:$IMAGE_TAG'
            }
        }

        stage('Docker Logout') {
            steps {
                sh 'docker logout $REGISTRY'
            }
        }

        stage('Update Kustomize Image') {
            steps {
                sh '''
                    for env in dev test prod
                    do
                        sed -i "s/newTag:.*/newTag: \\"$IMAGE_TAG\\"/" kustomize/overlays/$env/kustomization.yaml
                    done
                '''
            }
        }

        stage('Archive Kustomize') {
            steps {
                sh 'tar -czf kustomize-$BUILD_NUMBER.tar.gz kustomize/'
            }
        }

        stage('Upload to S3') {
            steps {
                sh '''
                    aws s3 cp kustomize-$BUILD_NUMBER.tar.gz \
                    s3://$S3_BUCKET/payment-app/
                '''
            }
        }
    }

    post {
        always {
            sh 'docker logout $REGISTRY || true'
        }
        success {
            echo 'Build completed successfully'
        }
        failure {
            echo 'Build failed'
        }
    }
}
