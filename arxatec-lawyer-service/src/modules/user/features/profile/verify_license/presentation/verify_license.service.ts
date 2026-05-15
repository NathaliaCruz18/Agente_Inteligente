import { AppError } from '../../../../../../utils/errors';
import { HttpStatusCodes } from '../../../../../../constants/http_status_codes';
import { findLicenseById } from '../data/verify_license.repository';
import { CALScraper } from '../utils';
import { LAWYER_MESSAGES } from '../../../../../../constants';
import { redisClient } from '../../../../../../config/redis';
import { logger } from '../../../../../../config/logger';

export async function verifyLicenseService(userId: string) {
  const lawyerDetails = await findLicenseById(userId);

  if (!lawyerDetails || !lawyerDetails.license_number) {
    throw new AppError(
      LAWYER_MESSAGES.LAWYER_LICENSE_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  const cacheKey = `verify_license:${lawyerDetails.license_number}`;

  try {
    const cachedResult = await redisClient.get(cacheKey);
    if (cachedResult) {
      logger.info(
        `[VerifyLicense] Returning cached result for license: ${lawyerDetails.license_number}`,
      );
      return JSON.parse(cachedResult);
    }
  } catch (error) {
    logger.error(`[VerifyLicense] Redis get error: ${error}`);
  }

  const scraper = new CALScraper();
  try {
    const enable = await scraper.verifyLicense(lawyerDetails.license_number);
    const result = { enable };

    try {
      await redisClient.set(cacheKey, JSON.stringify(result), {
        EX: 86400, // 1 day
      });
    } catch (error) {
      logger.error(`[VerifyLicense] Redis set error: ${error}`);
    }

    return result;
  } catch (error) {
    throw new AppError(
      LAWYER_MESSAGES.LAWYER_LICENSE_ERROR +
        (error instanceof Error ? error.message : String(error)),
      HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
    );
  }
}
