import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import YAML from 'yamljs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Function to recursively merge objects
function mergeDeep(target, source) {
  for (const key in source) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      if (!target[key]) target[key] = {};
      mergeDeep(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

// Build OpenAPI specification by combining multiple YAML files
export function buildOpenAPISpec() {
  try {
    console.log('🔨 Building OpenAPI specification...');
    
    // Load base specification
    const basePath = path.join(__dirname, 'docs', 'openapi', 'base.yaml');
    const baseSpec = YAML.load(basePath);
    console.log('✅ Loaded base specification');
    
    // Load schemas
    const schemasPath = path.join(__dirname, 'docs', 'openapi', 'components', 'schemas.yaml');
    const schemasSpec = YAML.load(schemasPath);
    console.log('✅ Loaded schemas');
    
    // Load path specifications
    const pathsDir = path.join(__dirname, 'docs', 'openapi', 'paths');
    const pathFiles = fs.readdirSync(pathsDir).filter(file => file.endsWith('.yaml'));
    
    let allPaths = {};
    pathFiles.forEach(file => {
      const filePath = path.join(pathsDir, file);
      const pathSpec = YAML.load(filePath);
      if (pathSpec.paths) {
        allPaths = { ...allPaths, ...pathSpec.paths };
      }
      console.log(`✅ Loaded paths from ${file}`);
    });
    
    // Combine all specifications
    const completeSpec = {
      ...baseSpec,
      paths: allPaths,
      components: {
        ...baseSpec.components,
        ...schemasSpec.components
      }
    };
    
    // Ensure output directory exists
    const outputDir = path.join(__dirname, 'docs', 'openapi', 'generated');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    // Write JSON specification
    const jsonPath = path.join(outputDir, 'openapi.json');
    fs.writeFileSync(jsonPath, JSON.stringify(completeSpec, null, 2));
    console.log('✅ Generated openapi.json');
    
    // Write YAML specification
    const yamlPath = path.join(outputDir, 'openapi.yaml');
    const yamlContent = YAML.stringify(completeSpec, 4);
    fs.writeFileSync(yamlPath, yamlContent);
    console.log('✅ Generated openapi.yaml');
    
    console.log('🎉 OpenAPI specification built successfully!');
    console.log(`   📄 JSON: ${jsonPath}`);
    console.log(`   📄 YAML: ${yamlPath}`);
    
    return completeSpec;
    
  } catch (error) {
    console.error('❌ Failed to build OpenAPI specification:', error.message);
    throw error;
  }
}

// CLI execution
if (import.meta.url.startsWith('file:')) {
  try {
    buildOpenAPISpec();
  } catch (error) {
    console.error('Build failed:', error);
    process.exit(1);
  }
}