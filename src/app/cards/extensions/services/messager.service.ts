import { getApiBaseUrl } from "../config";
import HttpWrapper from "./http.service";
import URLBuilder from "./urlBuilder";
import { PathParams, QueryParams } from "./urlBuilderType";

class ApiService extends HttpWrapper {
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

  public async getContactList(email: string, objectId: string) {
    const url = this.buildUrl(
      `/ui-card-data/twillio?email=${email}&objectId=${objectId}`
    );
    return this.get(url);
  }

  public async getMessageList(portalId: string, objectId: string, toNumber:string) {
    const url = this.buildUrl(
      `/api/v1/hubspot/messages?portalId=${portalId}&objectId=${objectId}&toNumber=${toNumber}`
    );
    return this.get(url);
  }

  public async getMessageLogs(
    portalId: string,
    objectId: string,
    page: number = 1,
    perPage: number = 10,
  ) {
    const url = this.buildUrl(
      `/api/v1/hubspot/message-logs?portalId=${portalId}&objectId=${objectId}&page=${page}&perPage=${perPage}`
    );
    return this.get(url);
  }

  public async getContactByID(portalId: string, objectId: string | number) {
    const url = this.buildUrl("/messages/:portalId/fundrequests/:objectId", {
      portalId,
      objectId,
    });
    return this.get(url);
  }

  public async getAircallNumbersProperties(payload: any) {
    const url = this.buildUrl(`/api/v1/hubspot/provider/numbers?portalId=${payload.portalId}`);
    return this.get(url);
  }
}

const service = new ApiService();
export default service;
