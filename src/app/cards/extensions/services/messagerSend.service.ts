import { getApiBaseUrl } from "../config";
import HttpWrapper from "./http.service";
import URLBuilder from "./urlBuilder";
import { PathParams, QueryParams } from "./urlBuilderType";

class MessageService extends HttpWrapper {
  private apiUrl: string;

  constructor() {
    super();
    this.apiUrl = getApiBaseUrl("url");
  }

  private buildUrl(
    path: string,
    pathParams?: PathParams,
    queryParams?: QueryParams
  ): string {
    const urlBuilder = new URLBuilder(
      `${this.apiUrl}${path}`,
      pathParams,
      queryParams
    );
    return urlBuilder.buildURL();
  }

  public async messageSend(payload: any) {
    const url = this.buildUrl('/api/v1/hubspot/messages', {});
    return this.post(url, payload);
  }

  public async cancelScheduleMessage(payload: any) {
    const url = this.buildUrl(`/api/v1/hubspot/schedule/cancel`, {});
    return this.post(url, payload);
  }
}

const messageService = new MessageService();
export default messageService;
