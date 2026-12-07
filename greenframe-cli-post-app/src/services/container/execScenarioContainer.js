const util = require('node:util');
const path = require('node:path');
const exec = util.promisify(require('node:child_process').exec);
const { CONTAINER_DEVICE_NAME } = require('../../constants');
const ScenarioError = require('../errors/ScenarioError');
const initDebug = require('debug');

const PROJECT_ROOT = path.resolve(__dirname, '../../../');
const debug = initDebug('greenframe:services:container:execScenarioContainer');
const isWindows = process.platform === 'win32';

const createContainer = async (extraHosts = [], envVars = [], envFile = '') => {
    const hostIP = isWindows
        ? 'host-gateway'
        : (await exec(`${PROJECT_ROOT}/dist/bash/getHostIP.sh`)).stdout.trim();
    const extraHostsFlags = extraHosts
        .map((extraHost) => ` --add-host ${extraHost}:${hostIP}`)
        .join('');

    const extraHostsEnv =
        extraHosts.length > 0 ? ` -e EXTRA_HOSTS=${extraHosts.join(',')}` : '';

    const envString = buildEnvVarList(envVars, envFile);

    debug(`Creating container ${CONTAINER_DEVICE_NAME} with extraHosts: ${extraHosts}`);

    const dockerCleanPreviousCommand = `docker rm -f ${CONTAINER_DEVICE_NAME}`;
    const hostEnv = isWindows ? '' : ` -e HOSTIP=${hostIP}${extraHostsEnv}`;
    const localhostAlias = isWindows ? '' : ` --add-host localhost:${hostIP}`;
    const volumeString = isWindows ? `-v "${process.cwd()}:/scenarios"` : '-v "$(pwd)":/scenarios';
    const dockerCreateCommand = `docker create --tty --name ${CONTAINER_DEVICE_NAME} --rm${hostEnv}${envString}${localhostAlias} ${extraHostsFlags} ${volumeString} mcr.microsoft.com/playwright:v1.30.0-focal`;

    const dockerStatCommand = `${dockerCleanPreviousCommand} &&  ${dockerCreateCommand}`;
    debug(`Docker command: ${dockerStatCommand}`);
    await exec(dockerStatCommand);

    debug(`Container ${CONTAINER_DEVICE_NAME} created`);

    debug(`Copying greenframe files to container ${CONTAINER_DEVICE_NAME}`);
    // For some reason, mounting the volume when you're doing docker in docker doesn't work, but the copy command does.
    const dockerCopyCommand = `docker cp ${isWindows ? `"${PROJECT_ROOT}"` : PROJECT_ROOT} ${CONTAINER_DEVICE_NAME}:/greenframe`;
    await exec(dockerCopyCommand);
    debug(`Files copied to container ${CONTAINER_DEVICE_NAME}`);
};

const startContainer = async () => {
    const { stderr } = await exec(`docker start ${CONTAINER_DEVICE_NAME}`);
    if (stderr) {
        throw new Error(stderr);
    }

    return 'OK';
};

const execScenarioContainer = async (
    scenario,
    url,
    { useAdblock, ignoreHTTPSErrors, locale, timezoneId } = {}
) => {
    try {
        let browserUrl = url;
        if (isWindows) {
            const parsedUrl = new URL(url);
            if (parsedUrl.hostname === 'localhost') {
                parsedUrl.hostname = 'host.docker.internal';
                browserUrl = parsedUrl.href;
            }
        }
        let command = `docker exec ${CONTAINER_DEVICE_NAME} node /greenframe/dist/runner/index.js --scenario="${encodeURIComponent(
            scenario
        )}" --url="${encodeURIComponent(browserUrl)}"`;

        if (useAdblock) {
            command += ` --useAdblock`;
        }

        if (ignoreHTTPSErrors) {
            command += ` --ignoreHTTPSErrors`;
        }

        if (locale) {
            command += ` --locale=${locale}`;
        }

        if (timezoneId) {
            command += ` --timezoneId=${timezoneId}`;
        }

        const { stdout, stderr } = await exec(command);

        if (stderr) {
            throw new Error(stderr);
        }

        const timelines = JSON.parse(stdout.split('=====TIMELINES=====')[1]);
        const milestones = JSON.parse(stdout.split('=====MILESTONES=====')[1] || '[]');

        return { timelines, milestones };
    } catch (error) {
        throw new ScenarioError(error.stderr || error.message);
    }
};

const stopContainer = async () => {
    try {
        // The container might take a while to stop.
        // We rename it to avoid conflicts when recreating it (if it is still removing while we try to create it again, it will fail).
        await exec(
            `docker rename ${CONTAINER_DEVICE_NAME} ${CONTAINER_DEVICE_NAME}-stopping && docker stop ${CONTAINER_DEVICE_NAME}-stopping`
        );
    } catch {
        // Avoid Throwing error.
        // If container is not running this command throw an error.
        return false;
    }

    return 'OK';
};

const buildEnvVarList = (envVars = [], envFile = '') => {
    const envVarString =
        envVars.length > 0
            ? envVars.reduce((list, envVarName) => {
                  if (envVarName.includes('=')) {
                      return `${list} -e ${envVarName}`;
                  }

                  const envVarValue = process.env[envVarName];
                  return `${list} -e ${envVarName}=${envVarValue}`;
              }, '')
            : '';

    const envVarFileString = envFile ? ` --env-file ${envFile}` : '';

    return `${envVarString}${envVarFileString ? envVarFileString : ''}`;
};

module.exports = {
    buildEnvVarList,
    createContainer,
    startContainer,
    execScenarioContainer,
    stopContainer,
};
