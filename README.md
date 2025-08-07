# Azure OpenAI Audio Transcription App

This Node.js application records audio from your microphone, converts it to the required format, and transcribes it using Azure OpenAI's Speech-to-Text API.

## Features
- Record audio from your microphone (5 seconds by default)
- Converts audio to 16kHz mono WAV using ffmpeg
- Sends audio to Azure OpenAI for transcription
- Outputs transcription and full JSON response

## Prerequisites
- **Node.js** (v18 or newer recommended)
- **npm**
- **SoX** (Sound eXchange) installed and added to your PATH ([Download SoX](https://sourceforge.net/projects/sox/files/sox/))
- **ffmpeg** installed and added to your PATH ([Download ffmpeg](https://ffmpeg.org/download.html))
- Azure OpenAI resource with a deployed transcription model

## Setup
1. **Clone the repository:**
   ```
   git clone <your-repo-url>
   cd Transcribe
   ```
2. **Install dependencies:**
   ```
   npm install
   ```
3. **Create a `.env` file** in the project root:
   ```env
   AZURE_OPENAI_ENDPOINT=your-azure-openai-endpoint
   AZURE_OPENAI_API_KEY=your-azure-openai-api-key
   ```
4. **Ensure SoX and ffmpeg are installed and in your system PATH.**
   - Test by running `sox --version` and `ffmpeg -version` in your terminal.

## Usage
Run the app with:
```
node transcribe.js
```
- The app will record 5 seconds of audio, convert it, and print the transcription result.
- Press `Ctrl+C` to stop recording early.

## Notes
- Do **not** commit your `.env` file or any secrets to public repositories.
- The microphone device name may need to be changed depending on your system.
- Temporary audio files are deleted after transcription.

## License
MIT
